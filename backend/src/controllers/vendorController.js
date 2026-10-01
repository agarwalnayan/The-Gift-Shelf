import Joi from 'joi';
import mongoose from 'mongoose';
import Vendor from '../models/Vendor.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

const vendorSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  contactName: Joi.string().trim().max(120).allow('').default(''),
  phone: Joi.string().trim().max(40).allow('').default(''),
  email: Joi.string().trim().email().max(254).allow('').default(''),
  address: Joi.string().trim().max(500).allow('').default(''),
  notes: Joi.string().trim().max(1000).allow('').default(''),
}).unknown(false);

const validateVendor = (body) => {
  const { error, value } = vendorSchema.validate(body);
  if (error) throw new ApiError(400, 'Invalid vendor details', error.details.map((detail) => detail.message));
  return value;
};

export const getVendors = asyncHandler(async (_req, res) => {
  const vendors = await Vendor.find().sort({ isActive: -1, name: 1 }).lean();
  res.status(200).json(new ApiResponse(200, { vendors }, 'Vendors fetched'));
});

export const createVendor = asyncHandler(async (req, res) => {
  const vendor = await Vendor.create({ ...validateVendor(req.body), createdBy: req.user._id });
  res.status(201).json(new ApiResponse(201, { vendor }, 'Vendor created'));
});

export const updateVendor = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid vendor id');
  const vendor = await Vendor.findByIdAndUpdate(
    req.params.id,
    { $set: validateVendor(req.body) },
    { new: true, runValidators: true }
  );
  if (!vendor) throw new ApiError(404, 'Vendor not found');
  res.status(200).json(new ApiResponse(200, { vendor }, 'Vendor updated'));
});

export const setVendorStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid vendor id');
  const { error, value } = Joi.object({ isActive: Joi.boolean().required() }).unknown(false).validate(req.body);
  if (error) throw new ApiError(400, 'Provide a valid vendor status');
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, { $set: { isActive: value.isActive } }, { new: true });
  if (!vendor) throw new ApiError(404, 'Vendor not found');
  res.status(200).json(new ApiResponse(200, { vendor }, 'Vendor status updated'));
});
