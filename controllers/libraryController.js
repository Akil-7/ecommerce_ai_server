const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get user's library (purchased items)
 * @route   GET /api/library
 * @access  Private
 */
const getLibrary = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'library.product',
    select: 'name images category resolution format',
  });

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  return successResponse(
    res,
    200,
    'Library retrieved successfully',
    {
      library: user.library,
      totalItems: user.library.length,
    }
  );
});

/**
 * @desc    Check if product is in library
 * @route   GET /api/library/check/:productId
 * @access  Private
 */
const checkInLibrary = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  const isInLibrary = user.library.some(
    item => item.product.toString() === productId
  );

  return successResponse(
    res,
    200,
    'Library check completed',
    { isInLibrary }
  );
});

/**
 * @desc    Get download URL for a library item
 * @route   GET /api/library/download/:productId
 * @access  Private
 */
const getDownloadUrl = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  const libraryItem = user.library.find(
    item => item.product.toString() === productId
  );

  if (!libraryItem) {
    return errorResponse(res, 404, 'Item not found in your library');
  }

  return successResponse(
    res,
    200,
    'Download URL retrieved',
    {
      downloadUrl: libraryItem.downloadUrl,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    }
  );
});

module.exports = {
  getLibrary,
  checkInLibrary,
  getDownloadUrl,
};
