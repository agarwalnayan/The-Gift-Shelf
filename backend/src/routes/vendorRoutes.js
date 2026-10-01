import express from 'express';
import { createVendor, getVendors, setVendorStatus, updateVendor } from '../controllers/vendorController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin', 'superadmin'));
router.get('/', getVendors);
router.post('/', createVendor);
router.put('/:id', updateVendor);
router.patch('/:id/status', setVendorStatus);

export default router;
