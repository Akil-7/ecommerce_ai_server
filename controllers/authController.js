const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { generateToken, generateTokenWithCookie } = require('../utils/generateToken');

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email: email.toLowerCase() });

  if (userExists) {
    return errorResponse(res, 400, 'User already exists with this email');
  }

  // Create new user
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password,
    avatar: name.trim()[0].toUpperCase(),
  });

  if (user) {
    // Generate token
    const token = generateTokenWithCookie(res, user._id);

    return successResponse(
      res,
      201,
      'User registered successfully',
      {
        user: user.getPublicProfile(),
        token,
      }
    );
  } else {
    return errorResponse(res, 400, 'Invalid user data');
  }
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and include password for comparison
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    return errorResponse(res, 401, 'Invalid email or password');
  }

  // Check if user is active
  if (!user.isActive) {
    return errorResponse(res, 401, 'Your account has been deactivated');
  }

  // Check password
  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return errorResponse(res, 401, 'Invalid email or password');
  }

  // Update last login
  user.lastLogin = Date.now();
  await user.save();

  // Generate token
  const token = generateTokenWithCookie(res, user._id);

  return successResponse(
    res,
    200,
    'Login successful',
    {
      user: user.getPublicProfile(),
      token,
    }
  );
});

/**
 * @desc    Logout user / clear cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  // Clear cookie
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  return successResponse(res, 200, 'Logged out successfully');
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('cart.product', 'name price images')
    .populate('library.product', 'name images');

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  return successResponse(
    res,
    200,
    'Profile retrieved successfully',
    { user: user.getPublicProfile() }
  );
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Update fields
  if (name) {
    user.name = name.trim();
    user.avatar = name.trim()[0].toUpperCase();
  }

  const updatedUser = await user.save();

  return successResponse(
    res,
    200,
    'Profile updated successfully',
    { user: updatedUser.getPublicProfile() }
  );
});

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return errorResponse(res, 400, 'Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return successResponse(res, 200, 'Password changed successfully');
});

/**
 * @desc    Delete user account
 * @route   DELETE /api/auth/profile
 * @access  Private
 */
const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Soft delete - deactivate account
  user.isActive = false;
  await user.save();

  // Clear cookie
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  return successResponse(res, 200, 'Account deactivated successfully');
});

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
};
