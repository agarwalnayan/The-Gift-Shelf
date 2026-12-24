import express from 'express';
import {
  updateProfile,
  changePassword,
  addAddress,
  updateAddress,
  deleteAddress,
  toggleWishlist,
  getAllUsers,
  getCustomers,
  getUserById,
  updateUserStatus,
  updateUserRole,
  resetUserPassword,
  searchUsers,
} from '../controllers/userController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { csrfProtection } from '../middleware/csrfMiddleware.js';

const router = express.Router();

router.use(protect);

router.patch('/profile', csrfProtection, updateProfile);
router.patch('/change-password', csrfProtection, changePassword);
router.post('/addresses', csrfProtection, addAddress);
router.put('/addresses/:addressId', csrfProtection, updateAddress);
router.delete('/addresses/:addressId', csrfProtection, deleteAddress);
router.patch('/wishlist/:productId', csrfProtection, toggleWishlist);

router.get('/', authorizeRoles('admin', 'superadmin'), getAllUsers);
router.get('/search', authorizeRoles('admin', 'superadmin'), searchUsers);
router.get('/customers', authorizeRoles('admin', 'superadmin'), getCustomers);
router.get('/:id', authorizeRoles('admin', 'superadmin'), getUserById);
router.patch('/:id/status', authorizeRoles('admin', 'superadmin'), csrfProtection, updateUserStatus);
router.patch('/:id/role', authorizeRoles('superadmin'), csrfProtection, updateUserRole);
router.patch('/:id/reset-password', authorizeRoles('admin', 'superadmin'), csrfProtection, resetUserPassword);

export default router;