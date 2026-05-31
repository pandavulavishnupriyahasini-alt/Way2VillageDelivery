const Order = require('../models/Order');
const Product = require('../models/Product');
const Trip = require('../models/Trip');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, deliveryType, deliveryAddress, notes, tripId } = req.body;

    // Validate items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`
        });
      }

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });

      totalAmount += product.price * item.quantity;

      // Update stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Calculate delivery fee
    let deliveryFee = deliveryType === 'fast_delivery' ? 50 : 30;

    const orderData = {
      customer: req.user.id,
      items: orderItems,
      deliveryType,
      deliveryAddress,
      totalAmount,
      deliveryFee,
      notes,
      statusHistory: [{ status: 'pending', note: 'Order placed' }]
    };

    // If traveller delivery and trip selected
    if (deliveryType === 'traveller' && tripId) {
      const trip = await Trip.findById(tripId);
      if (trip) {
        orderData.trip = tripId;
        orderData.assignedTo = trip.traveller;
      }
    }

    const order = await Order.create(orderData);

    // Populate order details
    await order.populate([
      { path: 'items.product', select: 'name image price' },
      { path: 'customer', select: 'name email phone' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = { customer: req.user.id };
    if (status) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const orders = await Order.find(query)
      .populate('items.product', 'name image price')
      .populate('assignedTo', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name image price description')
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name phone')
      .populate('trip');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    if (
      order.customer._id.toString() !== req.user.id &&
      order.assignedTo?._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
};

// @desc    Get orders for delivery (traveller/delivery boy)
// @route   GET /api/orders/delivery
// @access  Private (Traveller/Delivery Boy)
exports.getDeliveryOrders = async (req, res) => {
  try {
    const { status } = req.query;

    let query = { assignedTo: req.user.id };
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.product', 'name image price')
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching delivery orders',
      error: error.message
    });
  }
};

// @desc    Get pending orders along route (for travellers)
// @route   GET /api/orders/route-orders
// @access  Private (Traveller)
exports.getRouteOrders = async (req, res) => {
  try {
    const { tripId } = req.query;

    // If a specific tripId is provided and is not the literal 'all', verify the trip exists.
    // For now we return pending traveller orders (unassigned). In future this can
    // be expanded to match orders along the trip route.
    if (tripId && tripId !== 'all') {
      const trip = await Trip.findById(tripId);
      if (!trip) {
        return res.status(404).json({
          success: false,
          message: 'Trip not found'
        });
      }
      // Optionally use trip to filter orders by proximity/route. Currently we
      // still return all pending traveller orders so travellers can pick any.
    }

    // Find orders with traveller delivery type that are pending and unassigned
    const orders = await Order.find({
      status: 'pending',
      deliveryType: 'traveller',
      assignedTo: null
    })
      .populate('items.product', 'name image price weight')
      .populate('customer', 'name phone');

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching route orders',
      error: error.message
    });
  }
};

// @desc    Accept order (traveller/delivery boy)
// @route   PUT /api/orders/:id/accept
// @access  Private (Traveller/Delivery Boy)
exports.acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be accepted'
      });
    }

    order.assignedTo = req.user.id;
    order.status = 'accepted';
    order.statusHistory.push({
      status: 'accepted',
      note: `Accepted by ${req.user.name}`
    });

    // If trip is specified, add order to trip
    if (req.body.tripId) {
      order.trip = req.body.tripId;
      await Trip.findByIdAndUpdate(req.body.tripId, {
        $push: { orders: order._id }
      });
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order accepted successfully',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error accepting order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Traveller/Delivery Boy/Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note, currentLocation } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    if (
      order.assignedTo?.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`
    });

    if (currentLocation) {
      order.currentLocation = {
        ...currentLocation,
        updatedAt: new Date()
      };
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date();
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    if (order.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Can only cancel pending or accepted orders
    if (!['pending', 'accepted'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: req.body.reason || 'Order cancelled by user'
    });

    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
};
