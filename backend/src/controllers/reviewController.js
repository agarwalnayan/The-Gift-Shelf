import Review from '../models/Review.js';
import { getPagination } from '../utils/pagination.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

/**
 * POST /api/products/:productId/reviews
 * Only customers who have a delivered order containing this product can leave a review.
 * One review per user per product (enforced by unique index on Review model).
 */
export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title = '', comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    throw new ApiError(400, 'Please provide a rating between 1 and 5');
  }
  if (!comment || comment.trim().length < 5) {
    throw new ApiError(400, 'Please write a review comment (at least 5 characters)');
  }

  const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true }, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  // Verified buyer check — must have a delivered order containing this product
  const deliveredOrder = await Order.findOne({
    user: req.user._id,
    orderStatus: 'delivered',
    'orderItems.product': product._id,
  }).lean();

  if (!deliveredOrder) {
    throw new ApiError(403, 'You can only review products from your delivered orders');
  }

  // Check for duplicate review (the model has a unique index, but give a friendly error)
  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this product');
  }

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    rating: Number(rating),
    title: title.trim(),
    comment: comment.trim(),
  });

  // Recalculate product's average rating and count
  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  product.ratingsAverage = stats[0] ? Number(stats[0].avg.toFixed(1)) : 0;
  product.ratingsCount = stats[0]?.count || 0;
  await product.save();

  await review.populate('user', 'name');

  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted successfully'));
});

/**
 * GET /api/products/:productId/reviews
 * Public — list all reviews for a product, newest first.
 */
export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10, maxLimit: 50 });

  const [reviews, total] = await Promise.all([
    Review.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ product: productId }),
  ]);

  res.status(200).json(new ApiResponse(200, {
    reviews,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }, 'Reviews fetched successfully'));
});

/**
 * DELETE /api/products/:productId/reviews/:reviewId
 * Admin only — remove an inappropriate review and recalculate product rating.
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;

  const review = await Review.findOne({ _id: reviewId, product: productId });
  if (!review) throw new ApiError(404, 'Review not found');

  await review.deleteOne();

  // Recalculate rating after deletion
  const stats = await Review.aggregate([
    { $match: { product: review.product } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await Product.findByIdAndUpdate(productId, {
    ratingsAverage: stats[0] ? Number(stats[0].avg.toFixed(1)) : 0,
    ratingsCount: stats[0]?.count || 0,
  });

  res.status(200).json(new ApiResponse(200, null, 'Review deleted successfully'));
});
