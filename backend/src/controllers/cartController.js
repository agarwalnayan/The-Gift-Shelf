import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { validateCustomizationSelections } from '../utils/validateCustomizations.js';
import { validateCouponForSubtotal } from './couponController.js';

const CART_POPULATE_FIELDS = 'name images price discountPrice variants category tags collections isActive isDeleted';

/**
 * Resolve the current selling price for a cart line from the live product
 * document, so price changes made after an item was added to the cart are
 * reflected. Returns null when the product/variant is no longer purchasable.
 */
const resolveCurrentUnitPrice = (product, variantSku) => {
  if (!product || product.isDeleted || !product.isActive) return null;
  if (variantSku) {
    const variant = product.variants?.find((v) => v.sku === variantSku && v.isActive);
    if (!variant) return null;
    return variant.price ?? product.finalPrice;
  }
  return product.finalPrice;
};

/**
 * Refresh each populated cart line's stored price snapshot and persist it.
 * Returns true when anything changed.
 */
const repriceCartItems = (cart) => {
  let changed = false;
  for (const item of cart.items) {
    const currentPrice = resolveCurrentUnitPrice(item.product, item.variantSku);
    if (currentPrice != null && currentPrice !== item.priceAtAddition) {
      item.priceAtAddition = currentPrice;
      changed = true;
    }
  }
  return changed;
};

/**
 * Two cart lines are the "same" line (and should have their quantity merged)
 * only if they reference the same product, the same variant, and identical
 * customization selections. Otherwise a customer who orders two differently
 * personalized versions of the same product ends up with two distinct lines.
 */
const isSameLine = (item, productId, variantSku, customizations) => {
  if (item.product.toString() !== productId) return false;
  if ((item.variantSku || null) !== (variantSku || null)) return false;

  const a = JSON.stringify([...item.customizations].sort((x, y) => x.key.localeCompare(y.key)));
  const b = JSON.stringify(
    [...customizations].sort((x, y) => x.key.localeCompare(y.key)).map((c) => ({
      key: c.key,
      label: c.label,
      type: c.type,
      value: c.value,
      additionalPrice: c.additionalPrice,
    }))
  );

  return a === b;
};

export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', CART_POPULATE_FIELDS);

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  if (repriceCartItems(cart)) {
    await cart.save();
  }

  res.status(200).json(new ApiResponse(200, { cart }, 'Cart fetched successfully'));
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variantSku = null, customizations: rawCustomizations = [] } = req.body;

  const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true } });
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');

  let unitPrice = product.finalPrice;

  if (variantSku) {
    const variant = product.variants.find((v) => v.sku === variantSku && v.isActive);
    if (!variant) throw new ApiError(404, 'Selected variant not found');
    unitPrice = variant.price ?? product.finalPrice;
  }

  const { customizations, additionalPrice } = validateCustomizationSelections(product, rawCustomizations);

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find((item) => isSameLine(item, productId, variantSku, customizations));

  if (existingItem) {
    existingItem.quantity += Number(quantity);
    // Keep the snapshot aligned with the price the customer just saw.
    existingItem.priceAtAddition = unitPrice;
    existingItem.customizationPrice = additionalPrice;
  } else {
    cart.items.push({
      product: productId,
      variantSku,
      quantity,
      priceAtAddition: unitPrice,
      customizations,
      customizationPrice: additionalPrice,
    });
  }

  await cart.save();
  await cart.populate('items.product', CART_POPULATE_FIELDS);

  res.status(200).json(new ApiResponse(200, { cart }, 'Item added to cart'));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId, quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = cart.items.id(itemId);
  if (!item) throw new ApiError(404, 'Item not found in cart');

  if (quantity <= 0) {
    cart.items.pull({ _id: itemId });
  } else {
    const product = await Product.findOne({ _id: item.product, isDeleted: { $ne: true }, isActive: true });
    if (!product) throw new ApiError(404, 'Product not found');

    if (item.variantSku) {
      const variant = product.variants.find((v) => v.sku === item.variantSku && v.isActive);
      if (!variant) throw new ApiError(404, 'Selected variant is no longer available');
    }

    item.quantity = quantity;
    const currentPrice = resolveCurrentUnitPrice(product, item.variantSku);
    if (currentPrice != null) item.priceAtAddition = currentPrice;
  }

  await cart.save();
  await cart.populate('items.product', CART_POPULATE_FIELDS);

  res.status(200).json(new ApiResponse(200, { cart }, 'Cart updated successfully'));
});


export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.items.pull({ _id: req.params.itemId });
  await cart.save();
  await cart.populate('items.product', CART_POPULATE_FIELDS);

  res.status(200).json(new ApiResponse(200, { cart }, 'Item removed from cart'));
});

const cartSubtotal = (cart) =>
  cart.items.reduce((sum, item) => sum + (item.priceAtAddition + (item.customizationPrice || 0)) * item.quantity, 0);

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  if (!code) throw new ApiError(400, 'Coupon code is required');

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', CART_POPULATE_FIELDS);
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Your cart is empty');

  repriceCartItems(cart);

  const { coupon, discount } = await validateCouponForSubtotal(code, cartSubtotal(cart));

  cart.couponCode = coupon.code;
  await cart.save();

  res.status(200).json(new ApiResponse(200, { cart, discount, couponCode: coupon.code }, 'Coupon applied successfully'));
});

export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', CART_POPULATE_FIELDS);
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.couponCode = null;
  await cart.save();

  res.status(200).json(new ApiResponse(200, { cart, discount: 0 }, 'Coupon removed'));
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.status(200).json(new ApiResponse(200, { cart }, 'Cart cleared'));
});