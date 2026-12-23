import crypto from 'crypto';
import OrderRequest from '../models/OrderRequest.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { env } from '../config/env.js';
import { notifyOrderUpdate } from '../services/orderNotificationService.js';
import { createOrderRecord } from '../services/orderLifecycleService.js';
import { validateCustomizationSelections } from '../utils/validateCustomizations.js';
import { getPagination } from '../utils/pagination.js';

const TOKEN_EXPIRY_DAYS = 7;
const TOKEN_EXPIRY_MS = TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

const generateSecureToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  return {
    rawToken,
    hashedToken: crypto.createHash('sha256').update(rawToken).digest('hex'),
  };
};


// Admin: Create OrderRequest
export const createOrderRequest = asyncHandler(async (req, res) => {
  const { source, items, agreedPrice, discount, internalNotes } = req.body;

  // Validate products and variants exist
  // Also validate prices server-side to prevent frontend manipulation
  const validatedItems = [];
  for (const item of items) {
    const product = await Product.findById(item.product).select('+costPrice');
    if (!product || !product.isActive || product.isDeleted) {
      throw new ApiError(400, `Product ${item.name} is no longer available`);
    }

    let cataloguePrice = product.price;
    
    if (item.variantSku) {
      const variant = product.variants.find(v => v.sku === item.variantSku && v.isActive);
      if (!variant) {
        throw new ApiError(400, `Variant for ${item.name} is no longer available`);
      }
      cataloguePrice = variant.price ?? product.price;
    }

    // Server-side price validation: ensure the price matches catalogue price
    // Admin can still set different agreedPrice at order level, but item prices must be accurate
    if (item.price !== cataloguePrice) {
      console.warn(`[Social Order] Price mismatch for ${product.name}: frontend sent ${item.price}, catalogue price is ${cataloguePrice}`);
    }

    // Never trust client-supplied customization labels/prices: validate the
    // selections against the product's configuration and resolve prices on
    // the server.
    const { customizations, additionalPrice } = validateCustomizationSelections(
      product,
      item.customizations || []
    );

    validatedItems.push({
      product: product._id,
      name: product.name,
      price: cataloguePrice, // Use server-authoritative price
      costPrice: product.costPrice || 0,
      quantity: item.quantity,
      variantSku: item.variantSku || null,
      image: product.images?.[0]?.url || '', // Ensure image is set
      customizations,
      customizationPrice: additionalPrice,
    });
  }

  const { rawToken, hashedToken } = generateSecureToken();
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS);

  const orderRequest = await OrderRequest.create({
    token: hashedToken,
    status: 'pending',
    source,
    items: validatedItems,
    agreedPrice,
    discount: discount || 0,
    paymentMethod: 'gpay',
    paymentStatus: 'paid',
    internalNotes: internalNotes || '',
    expiresAt,
    createdBy: req.user._id,
  });

  const completionUrl = `${env.customerUrl.replace(/\/$/, '')}/social-order/${rawToken}`;

  res.status(201).json(new ApiResponse(201, {
    orderRequest,
    completionUrl,
  }, 'Order request created successfully'));
});

// Admin: List OrderRequests
export const getOrderRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = status ? { status } : {};

  const [orderRequests, total] = await Promise.all([
    OrderRequest.find(filter)
      .populate('createdBy', 'name email')
      .populate('completedOrder', '_id orderStatus totalPrice')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    OrderRequest.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, { orderRequests, total, page, totalPages: Math.ceil(total / limit) }, 'Order requests fetched successfully')
  );
});

// Admin: Get OrderRequest by ID
export const getOrderRequestById = asyncHandler(async (req, res) => {
  const orderRequest = await OrderRequest.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('completedOrder', '_id orderStatus totalPrice');

  if (!orderRequest) {
    throw new ApiError(404, 'Order request not found');
  }

  res.status(200).json(new ApiResponse(200, { orderRequest }, 'Order request fetched successfully'));
});

// Admin: Cancel OrderRequest
export const cancelOrderRequest = asyncHandler(async (req, res) => {
  const orderRequest = await OrderRequest.findById(req.params.id);

  if (!orderRequest) {
    throw new ApiError(404, 'Order request not found');
  }

  if (orderRequest.status !== 'pending') {
    throw new ApiError(400, 'Only pending order requests can be cancelled');
  }

  orderRequest.status = 'cancelled';
  await orderRequest.save();

  res.status(200).json(new ApiResponse(200, { orderRequest }, 'Order request cancelled successfully'));
});

// Public: Get OrderRequest by token (no auth required)
export const getPublicOrderRequest = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const orderRequest = await OrderRequest.findOne({ token: hashedToken })
    .populate('items.product', 'name images price discountPrice variants customizationOptions');

  if (!orderRequest) {
    throw new ApiError(404, 'Invalid or expired order request link');
  }

  if (orderRequest.status !== 'pending') {
    throw new ApiError(400, `This order request has been ${orderRequest.status}`);
  }

  if (new Date() > orderRequest.expiresAt) {
    orderRequest.status = 'expired';
    await orderRequest.save();
    throw new ApiError(400, 'This order request has expired');
  }

  // Disable caching for this endpoint to prevent 304 responses
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');

  res.status(200).json(new ApiResponse(200, { orderRequest }, 'Order request fetched successfully'));
});

// Public: Complete OrderRequest (no auth required)
export const completeOrderRequest = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { fullName, phone, email, line1, line2, city, state, postalCode, country, giftMessage, orderNotes, createAccount, password, updatedCustomizations } = req.body;

  // Email is now required for order notifications
  if (!email) {
    throw new ApiError(400, 'Email is required to complete your order');
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ApiError(400, 'Please provide a valid email address');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const orderRequest = await OrderRequest.findOne({ token: hashedToken }).select('+items.costPrice');

  if (!orderRequest) {
    throw new ApiError(404, 'Invalid or expired order request link');
  }

  if (orderRequest.status !== 'pending') {
    throw new ApiError(400, `This order request has been ${orderRequest.status}`);
  }

  if (new Date() > orderRequest.expiresAt) {
    orderRequest.status = 'expired';
    await orderRequest.save();
    throw new ApiError(400, 'This order request has expired');
  }

  // Validate products again
  for (const item of orderRequest.items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive || product.isDeleted) {
      throw new ApiError(400, `Product ${item.name} is no longer available`);
    }

    if (item.variantSku) {
      const variant = product.variants.find(v => v.sku === item.variantSku && v.isActive);
      if (!variant) {
        throw new ApiError(400, `Variant for ${item.name} is no longer available`);
      }
    }
  }

    // Validate and apply customer-edited customizations if provided, resolving
    // labels and prices server-side from the product configuration.
    let finalOrderItems = orderRequest.items;
    if (Array.isArray(updatedCustomizations) && updatedCustomizations.length > 0) {
      for (const submittedCustomization of updatedCustomizations) {
        const { itemIndex } = submittedCustomization;
        if (typeof itemIndex !== 'number' || itemIndex < 0 || itemIndex >= orderRequest.items.length) {
          throw new ApiError(400, `Invalid item index: ${itemIndex}`);
        }
      }

      finalOrderItems = await Promise.all(
        orderRequest.items.map(async (item, index) => {
          const edits = updatedCustomizations.filter((c) => c.itemIndex === index);
          if (edits.length === 0) return item;

          const product = await Product.findById(item.product);
          if (!product) {
            throw new ApiError(400, 'Product not found');
          }

          // Merge existing selections with customer edits by option key.
          const merged = new Map(
            (item.customizations || []).map((c) => [c.key, { key: c.key, value: c.value }])
          );
          edits.forEach((edit) => {
            if (!edit.key) throw new ApiError(400, 'A customization key is required');
            merged.set(edit.key, { key: edit.key, value: edit.value });
          });

          const { customizations, additionalPrice } = validateCustomizationSelections(
            product,
            [...merged.values()]
          );

          return {
            ...item.toObject(),
            customizations,
            customizationPrice: additionalPrice,
          };
        })
      );
    }

    // Calculate totals for record-keeping; keep the order arithmetic
    // internally consistent (itemsPrice - discountPrice + shippingPrice === totalPrice).
    const itemsPrice = finalOrderItems.reduce(
      (sum, item) => sum + ((item.price || 0) + (item.customizationPrice || 0)) * item.quantity,
      0
    );

    const agreedPrice = orderRequest.agreedPrice;
    let discountPrice = Math.min(itemsPrice, Math.max(0, orderRequest.discount || 0));
    let shippingPrice = 0;
    const netAfterDiscount = itemsPrice - discountPrice;
    if (agreedPrice >= netAfterDiscount) {
      shippingPrice = Number((agreedPrice - netAfterDiscount).toFixed(2));
    } else {
      discountPrice = Number(Math.max(0, itemsPrice - agreedPrice).toFixed(2));
    }

    const shippingAddress = {
      fullName,
      phone,
      email,
      line1,
      line2: line2 || '',
      city,
      state,
      postalCode,
      country: country || 'India',
    };

    let user = null;
    let userCreated = false;
    if (createAccount) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new ApiError(409, 'This email already has a TGS account. Please log in to your account.');
      }
      user = await User.create({
        name: fullName,
        email,
        password,
        phone,
      });
      userCreated = true;
    }

    try {
      const order = await createOrderRecord({
        user: user?._id, // null for guest orders
        orderItems: finalOrderItems,
        shippingAddress,
        paymentMethod: 'gpay',
        orderSource: orderRequest.source,
        giftMessage: giftMessage || '',
        orderNotes: orderNotes || '',
        itemsPrice,
        shippingPrice,
        discountPrice,
        whatsappCharge: 0,
        taxPrice: 0,
        totalPrice: agreedPrice,
        isPaid: true,
        paidAt: new Date(),
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
      }, {
        afterOrderCreated: async (createdOrder, session) => {
          const result = await OrderRequest.updateOne(
            { _id: orderRequest._id, status: 'pending', expiresAt: { $gt: new Date() } },
            { $set: { status: 'completed', completedOrder: createdOrder._id } },
            { session }
          );
          if (result.modifiedCount !== 1) {
            throw new ApiError(400, 'This order request has already been completed');
          }
        },
      });

      const emailSent = await notifyOrderUpdate(order._id, 'order_created');

      res.status(201).json(new ApiResponse(201, { 
        order, 
        accountCreated: createAccount,
        emailSent,
      }, emailSent
        ? 'Order completed successfully'
        : 'Order completed, but the confirmation email could not be sent'));
    } catch (error) {
      if (userCreated && user) {
        await User.findByIdAndDelete(user._id);
      }
      throw error;
    }
});
