const { Order, User, Product } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse, paginationMeta } = require('../utils/apiResponse');

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, paymentMethod, shippingAddress } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return errorResponse(res, 400, 'No order items');
  }

  // Verify products and calculate prices
  let itemsPrice = 0;
  const validatedItems = [];

  for (const item of orderItems) {
    const product = await Product.findById(item.product);

    if (!product) {
      return errorResponse(res, 404, `Product not found: ${item.product}`);
    }

    if (!product.isActive) {
      return errorResponse(res, 400, `Product not available: ${product.name}`);
    }

    validatedItems.push({
      product: product._id,
      name: product.name,
      image: product.primaryImage || product.images[0]?.url || '',
      price: product.price,
      quantity: item.quantity,
    });

    itemsPrice += product.price * item.quantity;
  }

  // Calculate totals
  const taxPrice = itemsPrice * 0.08; // 8% tax
  const shippingPrice = 0; // Digital products - free shipping
  const totalPrice = itemsPrice + taxPrice + shippingPrice;

  // Create order
  const order = await Order.create({
    user: req.user._id,
    orderItems: validatedItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  });

  // Update user library and clear cart
  const user = await User.findById(req.user._id);
  
  // Add to library
  const libraryItems = validatedItems.map(item => ({
    product: item.product,
    purchasedAt: new Date(),
    downloadUrl: `/api/library/download/${item.product}`,
  }));

  user.library.push(...libraryItems);
  
  // Add to purchase history
  user.purchases.push({
    orderId: order._id,
    total: totalPrice,
    purchasedAt: new Date(),
  });

  // Clear cart
  user.cart = [];
  
  // Add points
  user.points += Math.floor(totalPrice);

  await user.save();

  // Update product sales
  for (const item of validatedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { sales: item.quantity, stock: -item.quantity },
    });
  }

  return successResponse(
    res,
    201,
    'Order created successfully',
    { order }
  );
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate({
    path: 'user',
    select: 'name email',
  });

  if (!order) {
    return errorResponse(res, 404, 'Order not found');
  }

  // Check if user owns this order or is admin
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    return errorResponse(res, 403, 'Not authorized to view this order');
  }

  return successResponse(
    res,
    200,
    'Order retrieved successfully',
    { order }
  );
});

/**
 * @desc    Get logged in user orders
 * @route   GET /api/orders/myorders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments({ user: req.user._id });

  return successResponse(
    res,
    200,
    'Orders retrieved successfully',
    { orders },
    paginationMeta(page, limit, total)
  );
});

/**
 * @desc    Get all orders (Admin only)
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const orders = await Order.find({})
    .populate({
      path: 'user',
      select: 'name email',
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments({});

  return successResponse(
    res,
    200,
    'All orders retrieved successfully',
    { orders },
    paginationMeta(page, limit, total)
  );
});

/**
 * @desc    Update order to paid
 * @route   PUT /api/orders/:id/pay
 * @access  Private
 */
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return errorResponse(res, 404, 'Order not found');
  }

  // Check if user owns this order
  if (order.user.toString() !== req.user._id.toString()) {
    return errorResponse(res, 403, 'Not authorized to update this order');
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = {
    id: req.body.id,
    status: req.body.status,
    update_time: req.body.update_time,
    email_address: req.body.email_address,
  };
  order.status = 'completed';

  const updatedOrder = await order.save();

  return successResponse(
    res,
    200,
    'Order marked as paid',
    { order: updatedOrder }
  );
});

/**
 * @desc    Update order status (Admin only)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    return errorResponse(res, 404, 'Order not found');
  }

  order.status = status;

  if (status === 'completed') {
    order.deliveredAt = Date.now();
  }

  const updatedOrder = await order.save();

  return successResponse(
    res,
    200,
    'Order status updated',
    { order: updatedOrder }
  );
});

module.exports = {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderToPaid,
  updateOrderStatus,
};
