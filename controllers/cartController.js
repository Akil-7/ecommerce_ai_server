const { User, Product } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Get user's cart
 * @route   GET /api/cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'cart.product',
    select: 'name price images stock isActive',
  });

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Filter out inactive products and calculate totals
  const validCartItems = user.cart.filter(item => 
    item.product && item.product.isActive
  );

  const cartTotal = validCartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const cartCount = validCartItems.reduce(
    (count, item) => count + item.quantity,
    0
  );

  return successResponse(
    res,
    200,
    'Cart retrieved successfully',
    {
      cart: validCartItems,
      cartTotal,
      cartCount,
      tax: cartTotal * 0.08,
      totalWithTax: cartTotal * 1.08,
    }
  );
});

/**
 * @desc    Add item to cart
 * @route   POST /api/cart
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  // Check if product exists and is active
  const product = await Product.findById(productId);

  if (!product) {
    return errorResponse(res, 404, 'Product not found');
  }

  if (!product.isActive) {
    return errorResponse(res, 400, 'Product is not available');
  }

  if (product.stock < quantity) {
    return errorResponse(res, 400, 'Not enough stock available');
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Check if product already in cart
  const cartItemIndex = user.cart.findIndex(
    item => item.product.toString() === productId
  );

  if (cartItemIndex > -1) {
    // Update quantity if product already in cart
    user.cart[cartItemIndex].quantity += quantity;
  } else {
    // Add new item to cart
    user.cart.push({
      product: productId,
      quantity,
    });
  }

  await user.save();

  // Return updated cart
  const updatedUser = await User.findById(req.user._id).populate({
    path: 'cart.product',
    select: 'name price images stock',
  });

  const cartTotal = updatedUser.cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return successResponse(
    res,
    200,
    'Item added to cart',
    {
      cart: updatedUser.cart,
      cartTotal,
    }
  );
});

/**
 * @desc    Update cart item quantity
 * @route   PUT /api/cart/:productId
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  if (quantity < 1) {
    return errorResponse(res, 400, 'Quantity must be at least 1');
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Find cart item
  const cartItemIndex = user.cart.findIndex(
    item => item.product.toString() === productId
  );

  if (cartItemIndex === -1) {
    return errorResponse(res, 404, 'Item not found in cart');
  }

  // Check stock
  const product = await Product.findById(productId);
  if (product && product.stock < quantity) {
    return errorResponse(res, 400, 'Not enough stock available');
  }

  // Update quantity
  user.cart[cartItemIndex].quantity = quantity;
  await user.save();

  // Return updated cart
  const updatedUser = await User.findById(req.user._id).populate({
    path: 'cart.product',
    select: 'name price images stock',
  });

  const cartTotal = updatedUser.cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return successResponse(
    res,
    200,
    'Cart updated successfully',
    {
      cart: updatedUser.cart,
      cartTotal,
    }
  );
});

/**
 * @desc    Remove item from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private
 */
const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  // Remove item from cart
  user.cart = user.cart.filter(
    item => item.product.toString() !== productId
  );

  await user.save();

  // Return updated cart
  const updatedUser = await User.findById(req.user._id).populate({
    path: 'cart.product',
    select: 'name price images',
  });

  const cartTotal = updatedUser.cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return successResponse(
    res,
    200,
    'Item removed from cart',
    {
      cart: updatedUser.cart,
      cartTotal,
    }
  );
});

/**
 * @desc    Clear entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  user.cart = [];
  await user.save();

  return successResponse(
    res,
    200,
    'Cart cleared successfully',
    { cart: [], cartTotal: 0 }
  );
});

/**
 * @desc    Move cart item to library (after purchase)
 * @route   POST /api/cart/checkout
 * @access  Private
 */
const checkout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'cart.product',
    select: 'name price images stock',
  });

  if (!user) {
    return errorResponse(res, 404, 'User not found');
  }

  if (user.cart.length === 0) {
    return errorResponse(res, 400, 'Cart is empty');
  }

  // Calculate totals
  const cartTotal = user.cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // In a real app, process payment here
  // For demo, we'll simulate a successful purchase

  // Move items to library
  const purchasedItems = user.cart.map(item => ({
    product: item.product._id,
    purchasedAt: new Date(),
    downloadUrl: `/downloads/${item.product._id}`,
  }));

  user.library.push(...purchasedItems);

  // Add to purchases history
  user.purchases.push({
    total: cartTotal,
    purchasedAt: new Date(),
  });

  // Clear cart
  user.cart = [];

  // Add points for purchase
  user.points += Math.floor(cartTotal);

  await user.save();

  return successResponse(
    res,
    200,
    'Order placed successfully',
    {
      orderTotal: cartTotal,
      pointsEarned: Math.floor(cartTotal),
      libraryCount: user.library.length,
    }
  );
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  checkout,
};
