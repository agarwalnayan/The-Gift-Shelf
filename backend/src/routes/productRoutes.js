import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  createProduct,
  getAllProducts,
  getProductByIdOrSlug,
  updateProduct,
  updateProductImages,
  updateProductStatus,
  updateProductPublishStatus,
  updateProductFeature,
  bulkProductAction,
  bulkUpdateProducts,
  importProducts,
  softDeleteProduct,
  restoreProduct,
  permanentlyDeleteProduct,
  uploadCustomizationImage,
} from '../controllers/productController.js';
import { createReview, getProductReviews, deleteReview } from '../controllers/reviewController.js';
import { protect, authorizeRoles, attachUserIfPresent } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createProductSchema,
  updateProductSchema,
  productStatusSchema,
  productPublishSchema,
  productFeatureSchema,
  bulkActionSchema,
} from '../validations/productValidation.js';

const router = express.Router();

const productImages = upload.array('images', 8);
const customizationImageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many image uploads, please try again later.',
});

router.get('/', attachUserIfPresent, getAllProducts);
router.get('/:idOrSlug', attachUserIfPresent, getProductByIdOrSlug);

// Reviews (public read, authenticated write, admin delete)
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', protect, createReview);

// Customers upload personalization images here, so authentication (not admin
// role) is required and uploads are tightly rate limited.
router.use(protect);
router.post(
  '/:id/customization-image',
  customizationImageLimiter,
  upload.single('file'),
  uploadCustomizationImage
);

router.use(authorizeRoles('admin', 'superadmin'));

router.post('/', productImages, validate(createProductSchema), createProduct);

router.post('/bulk-update', bulkUpdateProducts);
router.post('/import', importProducts);
router.patch('/bulk', validate(bulkActionSchema), bulkProductAction);
router.patch('/:id/images', productImages, updateProductImages);
router.patch('/:id/status', validate(productStatusSchema), updateProductStatus);
router.patch('/:id/publish', validate(productPublishSchema), updateProductPublishStatus);
router.patch('/:id/feature', validate(productFeatureSchema), updateProductFeature);
router.patch('/:id/restore', restoreProduct);
router.put('/:id', productImages, validate(updateProductSchema), updateProduct);
router.patch('/:id', productImages, validate(updateProductSchema), updateProduct);

router.delete('/:id/permanent', authorizeRoles('superadmin'), permanentlyDeleteProduct);
router.delete('/:id', softDeleteProduct);
router.delete('/:productId/reviews/:reviewId', deleteReview);

export default router;
