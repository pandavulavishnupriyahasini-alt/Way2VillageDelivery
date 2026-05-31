const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
} = require('../controllers/productController');

// Public routes
router.get('/', getProducts);
router.get('/categories/list', getCategories);

// Admin routes
router.post('/', protect, roleCheck('admin'), upload.single('image'), createProduct);
router.put('/:id', protect, roleCheck('admin'), upload.single('image'), updateProduct);
router.delete('/:id', protect, roleCheck('admin'), deleteProduct);

// Public routes - must be last
router.get('/:id', getProduct);

module.exports = router;
