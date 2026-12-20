import Joi from 'joi';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import JournalEntry from '../models/JournalEntry.js';
import AccountingAccount from '../models/AccountingAccount.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import SiteSettings from '../models/SiteSettings.js';
import Promotion from '../models/Promotion.js';
import Vendor from '../models/Vendor.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { createRazorpayOrder, verifyRazorpaySignature } from '../services/razorpayService.js';
import { validateCouponForSubtotal, incrementCouponUsage } from './couponController.js';
import PromotionService from '../services/promotionService.js';
import { notifyOrderUpdate } from '../services/orderNotificationService.js';
import {
  cancelOrderAndReleaseInventory,
  cancelOrderReservation,
  confirmOrderPayment,
  createOrderWithStock,
  getOrderReservationExpiry,
  reserveStock,
  restoreStock,
  setOrderPaymentStatus,
} from '../services/inventoryReservationService.js';
import { validateCustomization } from '../utils/customizationValidation.js';
import User from '../models/User.js';
import { generateInvoice } from '../services/invoiceService.js';
import { createJournalEntry, ensureDefaultAccounts, moneyRound } from '../services/accountingService.js';


export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, giftMessage = '', orderNotes = '', promotionId } = req.body;

  if (!['razorpay', 'whatsapp', 'gpay'].includes(paymentMethod)) {
    throw new ApiError(400, 'Please select a valid payment method');
  }

  // Validate shipping address
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || 
      !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.state || 
      !shippingAddress.postalCode || !shippingAddress.country) {
    throw new ApiError(400, 'Please provide complete shipping address');
  }

  // Validate phone number (10 digits for India)
  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(shippingAddress.phone.replace(/\D/g, ''))) {
    throw new ApiError(400, 'Please provide a valid 10-digit phone number');
  }

  // Validate postal code (6 digits for India)
  const postalCodeRegex = /^\d{6}$/;
  if (!postalCodeRegex.test(shippingAddress.postalCode)) {
    throw new ApiError(400, 'Please provide a valid 6-digit postal code');
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate({
    path: 'items.product',
    select: '+costPrice',
    populate: { path: 'collections', select: 'name slug' },
  });
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Your cart is empty');

  const settings = await SiteSettings.getSingleton();
  const { freeShippingThreshold, shippingCharge, whatsappCharge, paymentOptions } = settings.commerce;

  if (paymentMethod === 'whatsapp' && !paymentOptions.whatsapp) {
    throw new ApiError(400, 'WhatsApp ordering is currently unavailable');
  }
  if (paymentMethod === 'razorpay' && !paymentOptions.razorpay) {
    throw new ApiError(400, 'Online payment is currently unavailable');
  }

  const orderItems = cart.items.map((item) => {
    let variantName = null;
    if (item.variantSku && item.product.variants) {
      const variant = item.product.variants.find(v => v.sku === item.variantSku);
      if (variant && variant.attributes && variant.attributes.length > 0) {
        variantName = variant.attributes.map(attr => attr.value).join(' / ');
      }
    }
    
    return {
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0]?.url || '',
      variantSku: item.variantSku || null,
      variantName,
      quantity: item.quantity,
      price: item.priceAtAddition,
      costPrice: item.product.costPrice || 0,
      customizations: item.customizations,
      customizationPrice: item.customizationPrice,
    };
  });

  const itemsPrice = orderItems.reduce(
    (sum, item) => sum + (item.price + item.customizationPrice) * item.quantity,
    0
  );

  const { coupon, discount: couponDiscount } = await validateCouponForSubtotal(cart.couponCode, itemsPrice);

  // Evaluate promotion if provided
  let promotionDiscount = 0;
  let appliedPromotion = null;
  let hasFreeShipping = false;

  if (promotionId) {
    const promotion = await Promotion.findOne({ _id: promotionId, status: 'active', isDeleted: { $ne: true } });
    if (!promotion) {
      throw new ApiError(400, 'Invalid or inactive promotion');
    }

    const cartItems = cart.items.map((item) => ({
      productId: item.product._id,
      quantity: item.quantity,
      price: item.priceAtAddition,
      categoryId: item.product.category,
      variantSku: item.variantSku,
      collectionTags: [
        ...(item.product.tags || []),
        ...(item.product.collections || []).flatMap(({ name, slug }) => [name, slug]),
      ],
    }));

    const evaluatedPromotions = await PromotionService.evaluatePromotions(
      cartItems,
      itemsPrice,
      req.user._id,
      false // TODO: determine if new customer from order history
    );

    const matchingPromotion = evaluatedPromotions.find(p => p.promotionId.toString() === promotionId);
    if (matchingPromotion) {
      promotionDiscount = matchingPromotion.discountAmount;
      appliedPromotion = matchingPromotion;
      hasFreeShipping = matchingPromotion.freeShipping;
    }
  }

  const totalDiscount = couponDiscount + promotionDiscount;
  const discountedSubtotal = itemsPrice - totalDiscount;

  // Calculate shipping - check both free shipping threshold and promotion
  const shippingPrice = hasFreeShipping ? 0 : (discountedSubtotal >= freeShippingThreshold ? 0 : shippingCharge);
  const whatsappSurcharge = paymentMethod === 'whatsapp' ? whatsappCharge : 0;
  
  // GST removed store-wide — no tax component in the total.
  const totalPrice = Number((discountedSubtotal + shippingPrice + whatsappSurcharge).toFixed(2));

  // Validate total is not negative
  if (totalPrice < 0) {
    throw new ApiError(400, 'Invalid order total');
  }

  const stockRequirements = {};
  for (const item of orderItems) {
    const key = `${item.product}_${item.variantSku || 'base'}`;
    if (!stockRequirements[key]) {
      stockRequirements[key] = {
        productId: item.product,
        variantSku: item.variantSku,
        name: item.name,
        quantity: 0
      };
    }
    stockRequirements[key].quantity += item.quantity;
  }

  for (const reqItem of Object.values(stockRequirements)) {
    const product = await Product.findById(reqItem.productId);
    if (!product || !product.isActive || product.isDeleted) {
      throw new ApiError(400, `Product ${reqItem.name} is no longer available`);
    }
    let availableStock = product.stock;
    if (reqItem.variantSku) {
      const variant = product.variants.find(v => v.sku === reqItem.variantSku && v.isActive);
      if (!variant) throw new ApiError(400, `Variant for ${reqItem.name} is no longer available`);
      availableStock = variant.stock;
    }
    if (availableStock < reqItem.quantity) {
      throw new ApiError(400, `Insufficient Stock: ${reqItem.name} is out of stock or does not have enough quantity.`);
    }
  }

  // Revalidate non-payment orders before reserving stock and persisting them.
  if (paymentMethod !== 'razorpay' && appliedPromotion) {
    const promotion = await Promotion.findById(appliedPromotion.promotionId);
    if (!promotion || promotion.status !== 'active' || promotion.isDeleted) {
      throw new ApiError(400, 'Promotion is no longer available');
    }
    if (promotion.maxUses && promotion.usedCount >= promotion.maxUses) {
      throw new ApiError(400, 'Promotion has reached its usage limit');
    }
  }

  const order = await createOrderWithStock({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    giftMessage,
    orderNotes,
    couponCode: coupon?.code || null,
    promotionId: appliedPromotion ? promotionId : null,
    promotionName: appliedPromotion ? appliedPromotion.promotionName : null,
    promotionDiscount,
    itemsPrice,
    cataloguePrice: itemsPrice, // For regular orders, catalogue equals items price
    shippingPrice,
    discountPrice: totalDiscount,
    whatsappCharge: whatsappSurcharge,
    taxPrice: 0,
    totalPrice,
  }, {
    reservationExpiresAt: paymentMethod === 'razorpay' ? getOrderReservationExpiry() : undefined,
  });

  if (paymentMethod === 'razorpay') {
    let razorpayOrder;
    try {
      razorpayOrder = await createRazorpayOrder(totalPrice, order._id.toString());
      order.paymentResult = { razorpayOrderId: razorpayOrder.id, status: 'created' };
      await order.save();
    } catch (error) {
      await cancelOrderReservation(order._id, 'Payment initialization failed');
      throw error;
    }

    return res
      .status(201)
      .json(new ApiResponse(201, { order, razorpayOrder }, 'Order created, proceed to payment'));
  }

  // Increment promotion usage count if promotion was applied
  if (order.promotionId) {
    const promotion = await Promotion.findById(order.promotionId);
    if (promotion) {
      await promotion.incrementUsage();
    }
  }

  // Increment coupon usage count
  await incrementCouponUsage(order.couponCode);

  cart.items = [];
  cart.couponCode = null;
  await cart.save();

  const orderNumber = order._id.toString().slice(-8).toUpperCase();

  const itemLines = orderItems
    .map((item) => {
      const personalization = item.customizations?.length
        ? ` (${item.customizations
          .map((c) => `${c.label}: ${Array.isArray(c.value) ? c.value.join(', ') : c.value}`)
          .join('; ')})`
        : '';
      return `- ${item.name} x${item.quantity}${personalization}`;
    })
    .join('\n');

  const addressLine = [
    shippingAddress.line1,
    shippingAddress.line2,
    `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.postalCode}`,
    shippingAddress.country,
  ]
    .filter(Boolean)
    .join(', ');

  const whatsappText = [
    'Hi! I would like to confirm my order.',
    '',
    `Order ID: #${orderNumber}`,
    `Name: ${shippingAddress.fullName}`,
    `Phone: ${shippingAddress.phone}`,
    `Address: ${addressLine}`,
    '',
    'Items:',
    itemLines,
    '',
    `Total: ₹${totalPrice}`,
  ].join('\n');

  const whatsappMessage = encodeURIComponent(whatsappText);
  const whatsappLink = settings.commerce.whatsappNumber
    ? `https://wa.me/${settings.commerce.whatsappNumber.replace(/\D/g, '')}?text=${whatsappMessage}`
    : null;

  const emailSent = await notifyOrderUpdate(order._id, 'order_created');

  res.status(201).json(new ApiResponse(
    201,
    { order, whatsappLink, emailSent },
    emailSent
      ? 'Order placed successfully'
      : 'Order placed, but the confirmation email could not be sent'
  ));
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'razorpay' || order.paymentResult?.razorpayOrderId !== razorpayOrderId) {
    throw new ApiError(400, 'Payment does not match this order');
  }

  const isValid = verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!isValid) throw new ApiError(400, 'Payment verification failed');

  // Prevent duplicate payment verification
  if (order.isPaid) {
    return res.status(200).json(new ApiResponse(200, { order }, 'Payment already verified'));
  }

  const { order: paidOrder, wasAlreadyPaid } = await confirmOrderPayment(order._id, razorpayOrderId, {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    status: 'paid',
  });
  if (wasAlreadyPaid) {
    return res.status(200).json(new ApiResponse(200, { order: paidOrder }, 'Payment already verified'));
  }

  // Increment promotion usage count if promotion was applied
  if (paidOrder.promotionId) {
    const promotion = await Promotion.findById(paidOrder.promotionId);
    if (promotion) {
      await promotion.incrementUsage();
    }
  }

  // Increment coupon usage count
  await incrementCouponUsage(paidOrder.couponCode);

  // Clear cart only if order has a user (guest orders don't have carts)
  if (paidOrder.user) {
    const cart = await Cart.findOne({ user: paidOrder.user });
    if (cart) {
      cart.items = [];
      cart.couponCode = null;
      await cart.save();
    }
  }

  res.status(200).json(new ApiResponse(200, { order: paidOrder }, 'Payment verified successfully'));
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { orders, count: orders.length }, 'Orders fetched successfully'));
});

export const getOrderById = asyncHandler(async (req, res) => {
  const isAdmin = ['admin', 'superadmin'].includes(req.user.role);
  const query = Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name images price discountPrice stock variants');
  if (isAdmin) {
    query
      .select('+vendor +vendorCost +vendorPaymentStatus +vendorPaidAt +vendorPaymentAccount')
      .populate('vendor', 'name')
      .populate('vendorPaymentAccount', 'name code');
  }
  const order = await query;
  if (!order) throw new ApiError(404, 'Order not found');

  // Guest orders (user: null) can only be accessed by admins
  const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
  if (!isOwner && !isAdmin) throw new ApiError(403, 'Not authorized to view this order');

  res.status(200).json(new ApiResponse(200, { order }, 'Order fetched successfully'));
});

export const updateOrderVendor = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    vendorId: Joi.alternatives().try(Joi.string().hex().length(24), Joi.valid('', null)).required(),
    vendorCost: Joi.number().min(0).precision(2).required(),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid vendor assignment', error.details.map((item) => item.message));
  if (value.vendorId && value.vendorCost <= 0) throw new ApiError(400, 'Enter a vendor cost greater than zero');
  if (!value.vendorId && value.vendorCost !== 0) throw new ApiError(400, 'Clear the vendor cost when removing the vendor');

  const order = await Order.findById(req.params.id)
    .select('+vendor +vendorCost +vendorPaymentStatus +vendorPaidAt +vendorPaymentAccount');
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.vendorPaymentStatus === 'paid') {
    throw new ApiError(409, 'Vendor assignment cannot be changed after its payment has been posted');
  }

  const vendor = value.vendorId ? await Vendor.findOne({ _id: value.vendorId, isActive: true }) : null;
  if (value.vendorId && !vendor) throw new ApiError(404, 'Active vendor not found');
  order.vendor = vendor?._id || null;
  order.vendorCost = value.vendorId ? moneyRound(value.vendorCost) : 0;
  order.vendorPaymentStatus = 'unpaid';
  order.vendorPaidAt = null;
  order.vendorPaymentAccount = null;
  await order.save();

  const updated = await Order.findById(order._id)
    .select('+vendor +vendorCost +vendorPaymentStatus +vendorPaidAt +vendorPaymentAccount')
    .populate('vendor', 'name');
  res.status(200).json(new ApiResponse(200, { order: updated }, 'Order vendor updated'));
});

export const recordOrderVendorPayment = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    entryDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    paymentAccount: Joi.string().hex().length(24).required(),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid vendor payment details', error.details.map((item) => item.message));
  const validatedDate = new Date(`${value.entryDate}T00:00:00Z`);
  if (Number.isNaN(validatedDate.getTime()) || validatedDate.toISOString().slice(0, 10) !== value.entryDate) {
    throw new ApiError(400, 'Provide a valid vendor payment date');
  }
  const parsedDate = new Date(`${value.entryDate}T00:00:00+05:30`);

  const session = await mongoose.startSession();
  let updatedOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id)
        .select('+vendor +vendorCost +vendorPaymentStatus +vendorPaidAt +vendorPaymentAccount')
        .populate({ path: 'vendor', select: 'name', options: { session } })
        .session(session);
      if (!order) throw new ApiError(404, 'Order not found');
      if (!order.vendor || order.vendorCost <= 0) throw new ApiError(400, 'Assign a vendor and cost before recording payment');
      if (order.vendorPaymentStatus === 'paid') throw new ApiError(409, 'Vendor payment has already been recorded');

      const paymentAccount = await AccountingAccount.findOne({
        _id: value.paymentAccount,
        type: 'asset',
        isActive: true,
      }).session(session);
      if (!paymentAccount) throw new ApiError(400, 'Choose an active cash or bank account');

      const accounts = await ensureDefaultAccounts(session);
      const expenseAccount = accounts.find((account) => account.systemCode === 'operating_expenses');
      if (!expenseAccount) throw new Error('Default operating expenses account is unavailable');
      const amount = moneyRound(order.vendorCost);
      await createJournalEntry({
        entryDate: parsedDate,
        description: `Vendor payment to ${order.vendor.name} for order #${order._id.toString().slice(-8).toUpperCase()}`,
        sourceType: 'expense',
        sourceId: order._id.toString(),
        sourceKey: `vendor-payment:${order._id}`,
        lines: [
          { account: expenseAccount._id, debit: amount },
          { account: paymentAccount._id, credit: amount },
        ],
        createdBy: req.user._id,
        session,
      });
      order.vendorPaymentStatus = 'paid';
      order.vendorPaidAt = parsedDate;
      order.vendorPaymentAccount = paymentAccount._id;
      await order.save({ session });
      updatedOrder = order;
    });
  } finally {
    await session.endSession();
  }

  const order = await Order.findById(updatedOrder._id)
    .select('+vendor +vendorCost +vendorPaymentStatus +vendorPaidAt +vendorPaymentAccount')
    .populate('vendor', 'name')
    .populate('vendorPaymentAccount', 'name code');
  res.status(201).json(new ApiResponse(201, { order }, 'Vendor payment recorded as an expense'));
});

export const updateManualOrderDetails = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    orderDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    agreedPrice: Joi.number().min(0).precision(2).required(),
    shippingPrice: Joi.number().min(0).precision(2).required(),
    orderItems: Joi.array().min(1).items(
      Joi.object({
        isCustom: Joi.valid(true).required(),
        name: Joi.string().trim().min(1).max(120).required(),
        price: Joi.number().positive().precision(2).required(),
        quantity: Joi.number().integer().min(1).max(1000).required(),
      }).unknown(false),
      Joi.object({
        isCustom: Joi.valid(false).default(false),
        product: Joi.string().trim().hex().length(24).required(),
        variantSku: Joi.string().trim().allow('', null).default(null),
        quantity: Joi.number().integer().min(1).max(1000).required(),
        customizations: Joi.array().items(Joi.object().unknown(true)).default([]),
      }).unknown(false)
    ).required(),
  }).unknown(false);
  const { error, value } = schema.validate(req.body);
  if (error) throw new ApiError(400, 'Invalid manual order details', error.details.map((item) => item.message));

  const parsedDate = new Date(`${value.orderDate}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value.orderDate) {
    throw new ApiError(400, 'Please provide a valid order date');
  }

  const session = await mongoose.startSession();
  let updatedOrderId;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id)
        .select('+orderItems.costPrice +manualOrderRevision +vendorPaymentStatus')
        .session(session);
      if (!order) throw new ApiError(404, 'Order not found');
      if (order.orderSource !== 'manual') throw new ApiError(400, 'Only manual orders can be edited here');
      if (order.orderStatus === 'cancelled' || order.paymentStatus === 'refunded' || order.refundedAmount > 0) {
        throw new ApiError(409, 'Cancelled or refunded orders cannot be edited');
      }

      const currentProducts = new Set(order.orderItems
        .filter((item) => !item.isCustom && item.product)
        .map((item) => item.product.toString()));
      const finalOrderItems = [];
      let cataloguePrice = 0;

      for (const item of value.orderItems) {
        if (item.isCustom) {
          const name = item.name.trim();
          const price = moneyRound(item.price);
          cataloguePrice += price * item.quantity;
          finalOrderItems.push({
            product: null,
            isCustom: true,
            name,
            image: '',
            variantSku: null,
            variantName: null,
            quantity: item.quantity,
            price,
            costPrice: 0,
            customizations: [],
            customizationPrice: 0,
          });
          continue;
        }

        const product = await Product.findById(item.product).select('+costPrice').session(session);
        if (!product || ((!product.isActive || product.isDeleted) && !currentProducts.has(item.product))) {
          throw new ApiError(400, `Product ${item.product} is no longer available`);
        }
        let variant = null;
        if (item.variantSku) {
          variant = product.variants.find((entry) => entry.sku === item.variantSku);
          if (!variant || (!variant.isActive && !order.orderItems.some((oldItem) =>
            oldItem.product?.toString() === item.product && oldItem.variantSku === item.variantSku
          ))) {
            throw new ApiError(400, `Variant for ${product.name} is no longer available`);
          }
        }
        const existingItem = order.orderItems.find((oldItem) =>
          oldItem.product?.toString() === item.product
        );
        const validatedCustomizations = existingItem
          ? existingItem.customizations.map((customization) => customization.toObject())
          : item.customizations.map((customization) => validateCustomization(product, customization));
        const basePrice = variant?.price ?? product.price ?? 0;
        const customizationPrice = validatedCustomizations.reduce(
          (sum, customization) => sum + (customization.additionalPrice || 0),
          0
        );
        cataloguePrice += (basePrice + customizationPrice) * item.quantity;
        finalOrderItems.push({
          product: product._id,
          isCustom: false,
          name: product.name,
          image: product.images?.[0]?.url || '',
          variantSku: item.variantSku || null,
          variantName: variant?.attributes?.map((attribute) => attribute.value).join(' / ') || null,
          quantity: item.quantity,
          price: basePrice,
          costPrice: product.costPrice || 0,
          customizations: validatedCustomizations,
          customizationPrice,
        });
      }

      const totalPrice = moneyRound(value.agreedPrice - order.discountPrice + value.shippingPrice);
      if (totalPrice <= 0) throw new ApiError(400, 'The final order amount must be greater than zero');

      if (order.stockReservationStatus === 'committed') {
        const quantitiesByStockKey = (items) => {
          const quantities = new Map();
          for (const item of items) {
            if (item.isCustom || !item.product) continue;
            const productId = item.product._id?.toString() || item.product.toString();
            const key = `${productId}:${item.variantSku || 'base'}`;
            const entry = quantities.get(key) || { ...item, product: productId, quantity: 0 };
            entry.quantity += item.quantity;
            quantities.set(key, entry);
          }
          return quantities;
        };
        const oldQuantities = quantitiesByStockKey(order.orderItems);
        const newQuantities = quantitiesByStockKey(finalOrderItems);
        const releases = [];
        const reservations = [];
        for (const [key, oldItem] of oldQuantities) {
          const difference = oldItem.quantity - (newQuantities.get(key)?.quantity || 0);
          if (difference > 0) releases.push({ ...oldItem, quantity: difference });
        }
        for (const [key, newItem] of newQuantities) {
          const difference = newItem.quantity - (oldQuantities.get(key)?.quantity || 0);
          if (difference > 0) reservations.push({ ...newItem, quantity: difference });
        }
        if (releases.length) await restoreStock(releases, session);
        if (reservations.length) await reserveStock(reservations, session);
      }

      const accounts = await ensureDefaultAccounts(session);
      const accountByCode = new Map(accounts.map((account) => [account.systemCode, account]));
      const receivable = accountByCode.get('receivable');
      const sales = accountByCode.get('sales');
      const cogsAccount = accountByCode.get('cogs');
      const inventoryAccount = accountByCode.get('inventory');
      if (!receivable || !sales || !cogsAccount || !inventoryAccount) {
        throw new Error('Required accounting accounts are unavailable');
      }

      const saleEntries = await JournalEntry.find({
        sourceType: 'order_sale',
        sourceId: order._id.toString(),
        status: 'posted',
      }).session(session).lean();
      const cogsEntries = await JournalEntry.find({
        sourceType: 'system',
        sourceId: order._id.toString(),
        status: 'posted',
        sourceKey: { $regex: `^order-cogs(-edit)?:${order._id.toString()}(:|$)` },
      }).session(session).lean();
      const candidateEntries = [...saleEntries, ...cogsEntries];
      const reversalKeys = candidateEntries.map((entry) =>
        `manual-order-edit-reversal:${order._id}:${entry._id}`
      );
      const existingReversals = await JournalEntry.find({ sourceKey: { $in: reversalKeys } }, 'sourceKey')
        .session(session)
        .lean();
      const reversedKeys = new Set(existingReversals.map((entry) => entry.sourceKey));
      const entriesToReverse = candidateEntries.filter((entry) =>
        !reversedKeys.has(`manual-order-edit-reversal:${order._id}:${entry._id}`)
      );
      for (const entry of entriesToReverse) {
        await createJournalEntry({
          entryDate: entry.entryDate,
          description: `Reversal of ${entry.description} after manual order edit`,
          sourceType: entry.sourceType === 'order_sale' ? 'order_sale_reversal' : 'system',
          sourceId: order._id.toString(),
          sourceKey: `manual-order-edit-reversal:${order._id}:${entry._id}`,
          lines: entry.lines.map((line) => ({
            account: line.account,
            debit: line.credit,
            credit: line.debit,
          })),
          createdBy: req.user._id,
          session,
        });
      }

      order.orderItems = finalOrderItems;
      order.itemsPrice = moneyRound(value.agreedPrice);
      order.cataloguePrice = moneyRound(cataloguePrice);
      order.shippingPrice = moneyRound(value.shippingPrice);
      order.totalPrice = totalPrice;
      order.manualOrderRevision = (order.manualOrderRevision || 0) + 1;
      order.createdAt = parsedDate;
      await order.save({ session });
      await Order.collection.updateOne(
        { _id: order._id },
        { $set: { createdAt: parsedDate } },
        { session }
      );

      const revisionKey = order.manualOrderRevision;
      await createJournalEntry({
        entryDate: parsedDate,
        description: `Sale for order #${order._id.toString().slice(-8).toUpperCase()} (revision ${revisionKey})`,
        sourceType: 'order_sale',
        sourceId: order._id.toString(),
        sourceKey: `manual-order-edit-sale:${order._id}:${revisionKey}`,
        lines: [
          { account: receivable._id, debit: totalPrice },
          { account: sales._id, credit: totalPrice },
        ],
        createdBy: req.user._id,
        session,
      });

      const cost = moneyRound(finalOrderItems.reduce(
        (sum, item) => sum + (Number(item.costPrice) || 0) * item.quantity,
        0
      ));
      if (cost > 0) {
        await createJournalEntry({
          entryDate: parsedDate,
          description: `Cost of goods for order #${order._id.toString().slice(-8).toUpperCase()} (revision ${revisionKey})`,
          sourceType: 'system',
          sourceId: order._id.toString(),
          sourceKey: `order-cogs-edit:${order._id}:${revisionKey}`,
          lines: [
            { account: cogsAccount._id, debit: cost },
            { account: inventoryAccount._id, credit: cost },
          ],
          createdBy: req.user._id,
          session,
        });
      }
      updatedOrderId = order._id;
    });
  } finally {
    await session.endSession();
  }

  const updatedOrder = await Order.findById(updatedOrderId)
    .populate('orderItems.product', 'name images price discountPrice stock variants')
    .select('+orderItems.costPrice');
  res.status(200).json(new ApiResponse(200, { order: updatedOrder }, 'Manual order updated'));
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = status ? { orderStatus: status } : {};
  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, { orders, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) }, 'Orders fetched successfully')
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const { orderStatus } = req.body;
  
  // Validate order status
  const validStatuses = ['pending', 'confirmed', 'preparing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'ndr', 'cancelled', 'returned'];
  if (!validStatuses.includes(orderStatus)) {
    throw new ApiError(400, 'Invalid order status');
  }

  // Store previous status for notification and history
  const previousStatus = order.orderStatus;

  // Only proceed if status actually changed
  if (previousStatus === orderStatus) {
    return res.status(200).json(new ApiResponse(200, { order }, 'Order status unchanged'));
  }

  if (orderStatus === 'cancelled') {
    const { order: cancelledOrder, previousStatus: actualPreviousStatus } =
      await cancelOrderAndReleaseInventory(order._id, {
        cancelReason: req.body.cancelReason || '',
        changedBy: req.user._id,
      });
    if (actualPreviousStatus === 'cancelled') {
      return res.status(200).json(new ApiResponse(200, { order: cancelledOrder }, 'Order status unchanged'));
    }

    const emailSent = await notifyOrderUpdate(
      cancelledOrder._id,
      'order_status_changed',
      { orderStatus: actualPreviousStatus }
    );

    return res.status(200).json(new ApiResponse(
      200,
      { order: cancelledOrder, emailSent },
      emailSent !== false
        ? 'Order status updated successfully'
        : 'Order status updated, but the notification email could not be sent'
    ));
  }

  // Update status and add to history
  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    changedBy: req.user._id,
    changedAt: new Date(),
  });

  if (orderStatus === 'delivered') order.deliveredAt = new Date();
  if (orderStatus === 'cancelled') {
    order.cancelledAt = new Date();
    order.cancelReason = req.body.cancelReason || '';
  }

  await order.save();

  const emailSent = orderStatus === 'pending'
    ? null
    : await notifyOrderUpdate(order._id, 'order_status_changed', { orderStatus: previousStatus });

  res.status(200).json(new ApiResponse(
    200,
    { order, emailSent },
    emailSent !== false
      ? 'Order status updated successfully'
      : 'Order status updated, but the notification email could not be sent'
  ));
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;
  if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    throw new ApiError(400, 'Please provide a valid payment status');
  }
  if (paymentStatus === 'refunded') {
    throw new ApiError(400, 'Record a refund from the Accounts panel so the ledger and payment status stay in sync');
  }

  const { order, previousPaymentStatus } = await setOrderPaymentStatus(req.params.id, paymentStatus);

  const emailSent = await notifyOrderUpdate(
    order._id,
    'payment_status_changed',
    { paymentStatus: previousPaymentStatus }
  );

  res.status(200).json(new ApiResponse(
    200,
    { order, emailSent },
    emailSent ? 'Payment status updated successfully' : 'Payment status updated, but the notification email could not be sent'
  ));
});

export const updateOrderTracking = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const { courierName, trackingId, trackingUrl, internalNotes } = req.body;

  // Store previous courier data for notification
  const previousCourierData = {
    name: order.courier?.name || '',
    trackingId: order.courier?.trackingId || '',
    trackingUrl: order.courier?.trackingUrl || '',
  };

  order.courier = {
    name: courierName !== undefined ? courierName : order.courier?.name || '',
    trackingId: trackingId !== undefined ? trackingId : order.courier?.trackingId || '',
    trackingUrl: trackingUrl !== undefined ? trackingUrl : order.courier?.trackingUrl || '',
  };
  if (internalNotes !== undefined) order.internalNotes = internalNotes;

  await order.save();

  const emailSent = await notifyOrderUpdate(
    order._id,
    'tracking_updated',
    { courier: previousCourierData }
  );

  res.status(200).json(new ApiResponse(
    200,
    { order, emailSent },
    emailSent ? 'Order tracking updated successfully' : 'Order tracking updated, but the notification email could not be sent'
  ));
});

export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  const hasAccountingEntries = await JournalEntry.exists({ sourceId: order._id.toString() });
  if (hasAccountingEntries) {
    throw new ApiError(409, 'Orders with accounting entries cannot be deleted. Cancel or refund the order to preserve the audit trail.');
  }

  if (order.stockReservationStatus === 'reserved') {
    await cancelOrderReservation(order._id, 'Order deleted by admin');
  }
  await order.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Order deleted successfully'));
});

// Admin: Create Manual Order
export const createManualOrder = asyncHandler(async (req, res) => {
  const { 
    userId, newCustomer, shippingAddress, 
    paymentMethod, paymentStatus, orderItems, 
    agreedPrice, shippingPrice, couponCode, orderDate,
    giftMessage = '', orderNotes = '', internalNotes = '', 
    sendEmail = false 
  } = req.body;

  if (typeof orderDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(orderDate)) {
    throw new ApiError(400, 'Please provide a valid order date');
  }
  const orderCreatedAt = new Date(`${orderDate}T00:00:00.000Z`);
  if (Number.isNaN(orderCreatedAt.getTime()) || orderCreatedAt.toISOString().slice(0, 10) !== orderDate) {
    throw new ApiError(400, 'Please provide a valid order date');
  }

  if (!['razorpay', 'whatsapp', 'cod', 'gpay'].includes(paymentMethod)) {
    throw new ApiError(400, 'Please select a valid payment method');
  }

  if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    throw new ApiError(400, 'Please select a valid payment status');
  }

  // Validate shipping address
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || 
      !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.state || 
      !shippingAddress.postalCode || !shippingAddress.country) {
    throw new ApiError(400, 'Please provide complete shipping address');
  }

  if (!orderItems || orderItems.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item');
  }

  // Verify stock and validate customizations
  const finalOrderItems = [];
  const stockRequirements = {};

  for (const item of orderItems) {
    if (item.isCustom === true) {
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      const price = Number(item.price);
      const quantity = Number(item.quantity);
      if (!name || name.length > 120 || !Number.isFinite(price) || price <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
        throw new ApiError(400, 'Custom items need a name, a price greater than zero, and a valid quantity');
      }
      finalOrderItems.push({
        product: null,
        isCustom: true,
        name,
        image: '',
        variantSku: null,
        variantName: null,
        quantity,
        price: moneyRound(price),
        costPrice: 0,
        customizations: [],
        customizationPrice: 0,
      });
      continue;
    }
    if (!item.product || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
      throw new ApiError(400, 'Catalogue items need a product and a valid quantity');
    }
    const product = await Product.findById(item.product).select('+costPrice');
    if (!product || !product.isActive || product.isDeleted) {
      throw new ApiError(400, `Product ${item.name || item.product} is no longer available`);
    }

    let availableStock = product.stock;
    if (item.variantSku) {
      const variant = product.variants.find(v => v.sku === item.variantSku && v.isActive);
      if (!variant) throw new ApiError(400, `Variant for ${product.name} is no longer available`);
      availableStock = variant.stock;
    }

    const key = `${item.product}_${item.variantSku || 'base'}`;
    if (!stockRequirements[key]) {
      stockRequirements[key] = { name: product.name, quantity: 0, availableStock };
    }
    stockRequirements[key].quantity += item.quantity;
    
    if (stockRequirements[key].quantity > stockRequirements[key].availableStock) {
      throw new ApiError(400, `Insufficient Stock: ${product.name} does not have enough quantity.`);
    }

    const validatedCustomizations = [];
    if (item.customizations && Array.isArray(item.customizations)) {
      for (const custom of item.customizations) {
        validatedCustomizations.push(validateCustomization(product, custom));
      }
    }

    // Determine catalogue price from DB (used for itemsPrice record-keeping).
    // For variant products: use the matched variant's price.
    // For base products: use product.price.
    // Falls back to 0 only if the product data has no price (shouldn't happen, but prevents a Mongoose required error).
    let basePrice;
    if (item.variantSku) {
      const matchedVariant = product.variants.find(v => v.sku === item.variantSku);
      basePrice = matchedVariant?.price ?? product.price ?? 0;
    } else {
      basePrice = product.price ?? 0;
    }

    const customizationPrice = validatedCustomizations.reduce((acc, curr) => acc + (curr.additionalPrice || 0), 0);

    // image is required by the Order schema — use the first product image if available, otherwise empty string.
    const itemImage = product.images?.[0]?.url || '';
    
    // Generate variant name from attributes if variant is selected
    let variantName = null;
    if (item.variantSku && product.variants) {
      const variant = product.variants.find(v => v.sku === item.variantSku);
      if (variant && variant.attributes && variant.attributes.length > 0) {
        variantName = variant.attributes.map(attr => attr.value).join(' / ');
      }
    }

    finalOrderItems.push({
      product: product._id,
      name: product.name,
      image: itemImage,
      variantSku: item.variantSku || null,
      variantName,
      quantity: item.quantity,
      price: basePrice,
      costPrice: product.costPrice || 0,
      customizations: validatedCustomizations,
      customizationPrice,
    });
  }

  let finalUser = null;
  let userCreated = false;

  const cataloguePrice = finalOrderItems.reduce(
    (sum, item) => sum + (item.price + item.customizationPrice) * item.quantity,
    0
  );

  // Validate coupon if provided - uses existing TGS coupon validation logic
  let couponDiscount = 0;
  let appliedCoupon = null;
  
  if (couponCode) {
    try {
      const result = await validateCouponForSubtotal(couponCode, cataloguePrice);
      couponDiscount = result.discount;
      appliedCoupon = result.coupon;
    } catch (error) {
      // Coupon validation failed - throw error to prevent order creation
      throw new ApiError(400, error.message || 'Invalid coupon code');
    }
  }

  // Calculate final amount: manual selling price - coupon discount + shipping
  // Following existing TGS business rule where coupon applies to catalogue but discount applies to manual price
  const finalAmount = agreedPrice - couponDiscount + (shippingPrice || 0);
  
  // Ensure final amount is never negative
  if (finalAmount < 0) {
    throw new ApiError(400, 'Coupon discount cannot exceed order total');
  }

  try {
    if (newCustomer) {
      const existingUser = await User.findOne({ email: newCustomer.email });
      if (existingUser) {
        throw new ApiError(409, 'A customer with this email already exists.');
      }
      finalUser = await User.create({
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        password: newCustomer.password,
      });
      userCreated = true;
    } else if (userId) {
      finalUser = await User.findById(userId);
      if (!finalUser) throw new ApiError(404, 'Selected customer not found');
    }

    const order = await createOrderWithStock({
      user: finalUser ? finalUser._id : null,
      orderItems: finalOrderItems,
      shippingAddress,
      paymentMethod,
      orderSource: 'manual',
      giftMessage,
      orderNotes,
      internalNotes,
      itemsPrice: agreedPrice,
      cataloguePrice,
      shippingPrice: shippingPrice || 0,
      discountPrice: couponDiscount, // Store coupon discount as discountPrice
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      whatsappCharge: 0,
      taxPrice: 0,
      totalPrice: finalAmount, // Use calculated final amount
      isPaid: paymentStatus === 'paid',
      paidAt: paymentStatus === 'paid' ? new Date() : undefined,
      paymentStatus,
      orderStatus: 'confirmed',
      createdAt: orderCreatedAt,
    });

    const emailSent = sendEmail && shippingAddress.email
      ? await notifyOrderUpdate(order._id, 'order_created')
      : false;

    res.status(201).json(new ApiResponse(
      201,
      { order, accountCreated: userCreated, emailSent },
      emailSent || !sendEmail
        ? 'Manual order created successfully'
        : 'Manual order created, but the confirmation email could not be sent'
    ));
  } catch (error) {
    if (userCreated && finalUser) {
      await User.findByIdAndDelete(finalUser._id);
    }
    throw error;
  }
});

/**
 * Download invoice for an order
 * Customers can only download their own orders
 * Admins can download any order
 */
export const downloadOrderInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Security check: customers can only access their own orders
  const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
  const isOwnOrder = order.user && order.user.toString() === req.user._id.toString();

  if (!isAdmin && !isOwnOrder) {
    throw new ApiError(403, 'You do not have permission to access this invoice');
  }

  try {
    const invoiceBuffer = await generateInvoice(order);
    const orderNumber = order._id.toString().slice(-8).toUpperCase();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="TGS-Invoice-${orderNumber}.pdf"`);
    res.send(invoiceBuffer);
  } catch (error) {
    console.error('[orderController] Failed to generate invoice:', error.message);
    throw new ApiError(500, 'Failed to generate invoice');
  }
});