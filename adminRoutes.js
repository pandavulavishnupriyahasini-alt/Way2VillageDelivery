const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  getDashboardStats,
  getAllUsers,
  getUserById,
  verifyTraveller,
  updateUserStatus,
  changeUserRole,
  deleteUser,
  getAllOrders,
  assignDeliveryBoy,
  updateOrderStatus,
  updatePaymentStatus
} = require('../controllers/adminController');

// All routes require admin role
router.use(protect, roleCheck('admin'));

// Dashboard
router.get('/stats', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/verify', verifyTraveller);
router.put('/users/:id/status', updateUserStatus);
router.put('/users/:id/role', changeUserRole);
router.delete('/users/:id', deleteUser);

// Order management
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/payment', updatePaymentStatus);
router.put('/orders/:id/assign', assignDeliveryBoy);

module.exports = router;
