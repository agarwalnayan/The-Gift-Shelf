import express from 'express';
import {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
  updateOrderTracking,
  deleteOrder,
  createManualOrder,
  downloadOrderInvoice,
  updateOrderVendor,
  recordOrderVendorPayment,
  updateManualOrderDetails,
} from '../controllers/orderController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { csrfProtection } from '../middleware/csrfMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', csrfProtection, createOrder);
router.post('/manual', authorizeRoles('admin', 'superadmin'), csrfProtection, createManualOrder);
router.post('/verify-payment', verifyPayment);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.get('/:id/invoice', downloadOrderInvoice);

router.get('/', authorizeRoles('admin', 'superadmin'), getAllOrders);
router.patch('/:id/status', authorizeRoles('admin', 'superadmin'), csrfProtection, updateOrderStatus);
router.patch('/:id/payment-status', authorizeRoles('admin', 'superadmin'), csrfProtection, updatePaymentStatus);
router.patch('/:id/tracking', authorizeRoles('admin', 'superadmin'), csrfProtection, updateOrderTracking);
router.patch('/:id/vendor', authorizeRoles('admin', 'superadmin'), csrfProtection, updateOrderVendor);
router.post('/:id/vendor-payment', authorizeRoles('admin', 'superadmin'), csrfProtection, recordOrderVendorPayment);
router.patch('/:id/manual-details', authorizeRoles('admin', 'superadmin'), csrfProtection, updateManualOrderDetails);
router.delete('/:id', authorizeRoles('admin', 'superadmin'), csrfProtection, deleteOrder);

export default router;