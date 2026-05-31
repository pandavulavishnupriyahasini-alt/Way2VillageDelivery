const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  createTrip,
  getTrips,
  getTrip,
  getMyTrips,
  updateTrip,
  updateTripStatus,
  cancelTrip,
  updateLocation
} = require('../controllers/tripController');

// Public routes
router.get('/', getTrips);

// Traveller routes (specific routes before generic :id)
router.post('/', protect, roleCheck('traveller'), createTrip);
router.get('/traveller/my-trips', protect, roleCheck('traveller'), getMyTrips);
router.put('/:id', protect, roleCheck('traveller'), updateTrip);
router.put('/:id/status', protect, roleCheck('traveller'), updateTripStatus);
router.put('/:id/cancel', protect, roleCheck('traveller', 'admin'), cancelTrip);
router.put('/:id/location', protect, roleCheck('traveller'), updateLocation);

// Public route - must be last
router.get('/:id', getTrip);

module.exports = router;
