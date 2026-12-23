import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { name, phone } },
    { new: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, { user }, 'Profile updated successfully'));
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required');
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long');
  }

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password changed successfully'));
});

export const addAddress = asyncHandler(async (req, res) => {
  const { phone, postalCode, ...rest } = req.body;

  // Validate phone number (10 digits for India)
  const phoneRegex = /^[6-9]\d{9}$/;
  if (phone && !phoneRegex.test(phone.replace(/\D/g, ''))) {
    throw new ApiError(400, 'Please provide a valid 10-digit phone number');
  }

  // Validate postal code (6 digits for India)
  const postalCodeRegex = /^\d{6}$/;
  if (postalCode && !postalCodeRegex.test(postalCode)) {
    throw new ApiError(400, 'Please provide a valid 6-digit postal code');
  }

  const user = await User.findById(req.user._id);

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(201).json(new ApiResponse(201, { addresses: user.addresses }, 'Address added successfully'));
});

export const updateAddress = asyncHandler(async (req, res) => {
  const { phone, postalCode, ...rest } = req.body;

  // Validate phone number (10 digits for India)
  const phoneRegex = /^[6-9]\d{9}$/;
  if (phone && !phoneRegex.test(phone.replace(/\D/g, ''))) {
    throw new ApiError(400, 'Please provide a valid 10-digit phone number');
  }

  // Validate postal code (6 digits for India)
  const postalCodeRegex = /^\d{6}$/;
  if (postalCode && !postalCodeRegex.test(postalCode)) {
    throw new ApiError(400, 'Please provide a valid 6-digit postal code');
  }

  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, 'Address not found');

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  Object.assign(address, req.body);
  await user.save();

  res.status(200).json(new ApiResponse(200, { addresses: user.addresses }, 'Address updated successfully'));
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((addr) => addr._id.toString() !== req.params.addressId);
  await user.save();

  res.status(200).json(new ApiResponse(200, { addresses: user.addresses }, 'Address removed successfully'));
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { productId } = req.params;

  const exists = user.wishlist.some((id) => id.toString() === productId);

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }

  await user.save();

  res.status(200).json(new ApiResponse(200, { wishlist: user.wishlist }, 'Wishlist updated'));
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  res.status(200).json(new ApiResponse(200, { users, count: users.length }, 'Users fetched successfully'));
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(200).json(new ApiResponse(200, { users: [] }, 'Search query required'));
  }

  // Escape user input so it is matched as a literal substring rather than
  // being interpreted as a regular expression (which could be abused for
  // catastrophic backtracking).
  const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const searchRegex = new RegExp(escapedQuery, 'i');
  
  const users = await User.find({
    $or: [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex }
    ]
  })
  .select('_id name email phone')
  .limit(20);

  res.status(200).json(new ApiResponse(200, { users }, 'Users found'));
});

export const getCustomers = asyncHandler(async (req, res) => {
  // Find users who have placed at least one order
  const customers = await User.aggregate([
    {
      $lookup: {
        from: 'orders',
        localField: '_id',
        foreignField: 'user',
        pipeline: [
          { $project: { _id: 1 } },
          { $limit: 1 },
        ],
        as: 'orders'
      }
    },
    {
      $match: {
        orders: { $ne: [] }
      }
    },
    {
      $project: {
        password: 0,
        passwordResetToken: 0,
        passwordResetExpires: 0,
      }
    }
  ]);

  res.status(200).json(new ApiResponse(200, { users: customers, count: customers.length }, 'Customers fetched successfully'));
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'User not found');

  res.status(200).json(new ApiResponse(200, { user }, 'User fetched successfully'));
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password) throw new ApiError(400, 'Password is required');

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role !== 'customer' && req.user.role !== 'superadmin') {
    throw new ApiError(403, 'Only a superadmin can manage another admin account');
  }

  user.password = password;
  await user.save();

  res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'Password reset successfully'));
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role !== 'customer' && req.user.role !== 'superadmin') {
    throw new ApiError(403, 'Only a superadmin can manage another admin account');
  }

  user.isActive = req.body.isActive;
  await user.save();

  res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'User status updated'));
});

export const updateUserRole = asyncHandler(async (req, res) => {
  if (req.user.role !== 'superadmin') {
    throw new ApiError(403, 'Only a superadmin can assign staff roles');
  }
  const { role } = req.body;
  if (!['customer', 'accounts', 'admin', 'superadmin'].includes(role)) {
    throw new ApiError(400, 'Please provide a valid user role');
  }
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot change your own role');
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { role } },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, { user: user.toSafeObject() }, 'User role updated'));
});