const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createOrder,
  getMyOrders,
  getOrder,
  getDeliveryOrders,
  getRouteOrders,
  acceptOrder,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/orderController');

// Delivery personnel routes (specific routes before generic :id)
router.get('/delivery/assigned', protect, roleCheck('traveller', 'delivery_boy'), getDeliveryOrders);
router.get('/delivery/route-orders', protect, roleCheck('traveller'), getRouteOrders);

// User routes
router.post('/', protect, createOrder);
router.get('/', protect, getMyOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/accept', protect, roleCheck('traveller', 'delivery_boy'), acceptOrder);
router.put('/:id/status', protect, roleCheck('traveller', 'delivery_boy', 'admin'), updateOrderStatus);

module.exports = router;
