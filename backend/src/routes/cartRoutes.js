import express from 'express';
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { csrfProtection } from '../middleware/csrfMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', csrfProtection, addToCart);
router.patch('/', csrfProtection, updateCartItem);
router.post('/coupon', csrfProtection, applyCoupon);
router.delete('/coupon', csrfProtection, removeCoupon);
router.delete('/:itemId', csrfProtection, removeFromCart);
router.delete('/', csrfProtection, clearCart);

export default router;