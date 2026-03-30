const express = require('express');
const router = express.Router();

const {
  getLibrary,
  checkInLibrary,
  getDownloadUrl,
} = require('../controllers/libraryController');

const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/library
 * @desc    Get user's library
 * @access  Private
 */
router.get('/', protect, getLibrary);

/**
 * @route   GET /api/library/check/:productId
 * @desc    Check if product is in library
 * @access  Private
 */
router.get('/check/:productId', protect, checkInLibrary);

/**
 * @route   GET /api/library/download/:productId
 * @desc    Get download URL for library item
 * @access  Private
 */
router.get('/download/:productId', protect, getDownloadUrl);

module.exports = router;
