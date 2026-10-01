import Product from '../models/Product.js';
import ApiError from './ApiError.js';

export const decrementStock = async (item, session) => {
  const productId = item.product?._id ?? item.product;
  const filter = item.variantSku
    ? {
        _id: productId,
        variants: {
          $elemMatch: {
            sku: item.variantSku,
            stock: { $gte: item.quantity },
          },
        },
      }
    : { _id: productId, stock: { $gte: item.quantity } };
  const update = item.variantSku
    ? { $inc: { 'variants.$.stock': -item.quantity } }
    : { $inc: { stock: -item.quantity } };

  const result = await Product.updateOne(filter, update, session ? { session } : {});
  if (result.modifiedCount !== 1) {
    throw new ApiError(409, `Insufficient stock for ${item.name || 'a product in your order'}`);
  }
};

export const incrementStock = async (item, session) => {
  const productId = item.product?._id ?? item.product;
  if (item.variantSku) {
    const result = await Product.updateOne(
      { _id: productId, 'variants.sku': item.variantSku },
      { $inc: { 'variants.$.stock': item.quantity } },
      session ? { session } : {}
    );
    if (result.modifiedCount !== 1) {
      throw new ApiError(409, `Could not restore stock for ${item.name || 'a product in your order'}`);
    }
  } else {
    const result = await Product.updateOne(
      { _id: productId },
      { $inc: { stock: item.quantity } },
      session ? { session } : {}
    );
    if (result.modifiedCount !== 1) {
      throw new ApiError(409, `Could not restore stock for ${item.name || 'a product in your order'}`);
    }
  }
};
