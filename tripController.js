const Trip = require('../models/Trip');
const Order = require('../models/Order');

// @desc    Create new trip
// @route   POST /api/trips
// @access  Private (Traveller)
exports.createTrip = async (req, res) => {
  try {
    const {
      fromLocation,
      toLocation,
      waypoints,
      departureDate,
      departureTime,
      estimatedArrival,
      availableCapacity,
      pricePerKg,
      vehicleType,
      notes
    } = req.body;

    const trip = await Trip.create({
      traveller: req.user.id,
      fromLocation,
      toLocation,
      waypoints,
      departureDate,
      departureTime,
      estimatedArrival,
      availableCapacity,
      pricePerKg,
      vehicleType,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating trip',
      error: error.message
    });
  }
};

// @desc    Get all available trips
// @route   GET /api/trips
// @access  Public
exports.getTrips = async (req, res) => {
  try {
    const { from, to, date, status = 'scheduled' } = req.query;

    let query = { status };

    // Filter by date if provided
    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.departureDate = {
        $gte: searchDate,
        $lt: nextDay
      };
    } else {
      // Only show future trips
      query.departureDate = { $gte: new Date() };
    }

    const trips = await Trip.find(query)
      .populate('traveller', 'name phone isVerified')
      .sort({ departureDate: 1 });

    res.json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trips',
      error: error.message
    });
  }
};

// @desc    Get single trip
// @route   GET /api/trips/:id
// @access  Public
exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('traveller', 'name phone email isVerified')
      .populate({
        path: 'orders',
        populate: {
          path: 'customer',
          select: 'name phone'
        }
      });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    res.json({
      success: true,
      trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trip',
      error: error.message
    });
  }
};

// @desc    Get my trips (traveller)
// @route   GET /api/trips/my-trips
// @access  Private (Traveller)
exports.getMyTrips = async (req, res) => {
  try {
    const { status } = req.query;

    let query = { traveller: req.user.id };
    if (status) {
      query.status = status;
    }

    const trips = await Trip.find(query)
      .populate({
        path: 'orders',
        populate: [
          { path: 'customer', select: 'name phone' },
          { path: 'items.product', select: 'name weight' }
        ]
      })
      .sort({ departureDate: -1 });

    res.json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching trips',
      error: error.message
    });
  }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
// @access  Private (Traveller)
exports.updateTrip = async (req, res) => {
  try {
    let trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check ownership
    if (trip.traveller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this trip'
      });
    }

    // Cannot update if trip is in progress or completed
    if (['in_progress', 'completed'].includes(trip.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update trip at this stage'
      });
    }

    trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Trip updated successfully',
      trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating trip',
      error: error.message
    });
  }
};

// @desc    Update trip status
// @route   PUT /api/trips/:id/status
// @access  Private (Traveller)
exports.updateTripStatus = async (req, res) => {
  try {
    const { status, currentLocation } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check ownership
    if (trip.traveller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this trip'
      });
    }

    trip.status = status;

    if (currentLocation) {
      trip.currentLocation = {
        ...currentLocation,
        updatedAt: new Date()
      };
    }

    // If trip is completed, update all associated orders
    if (status === 'completed') {
      await Order.updateMany(
        { trip: trip._id, status: 'in_transit' },
        { 
          status: 'delivered',
          deliveredAt: new Date(),
          $push: { statusHistory: { status: 'delivered', note: 'Trip completed' } }
        }
      );
    }

    await trip.save();

    res.json({
      success: true,
      message: 'Trip status updated successfully',
      trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating trip status',
      error: error.message
    });
  }
};

// @desc    Cancel trip
// @route   PUT /api/trips/:id/cancel
// @access  Private (Traveller)
exports.cancelTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check ownership
    if (trip.traveller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this trip'
      });
    }

    if (trip.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel trip at this stage'
      });
    }

    // Unassign all orders from this trip
    await Order.updateMany(
      { trip: trip._id },
      { 
        $unset: { trip: 1, assignedTo: 1 },
        status: 'pending',
        $push: { statusHistory: { status: 'pending', note: 'Trip cancelled, order reassigned' } }
      }
    );

    trip.status = 'cancelled';
    await trip.save();

    res.json({
      success: true,
      message: 'Trip cancelled successfully',
      trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling trip',
      error: error.message
    });
  }
};

// @desc    Update trip location (live tracking)
// @route   PUT /api/trips/:id/location
// @access  Private (Traveller)
exports.updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    // Check ownership
    if (trip.traveller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    trip.currentLocation = {
      lat,
      lng,
      updatedAt: new Date()
    };

    await trip.save();

    // Also update location for all orders in this trip
    await Order.updateMany(
      { trip: trip._id },
      { currentLocation: { lat, lng, updatedAt: new Date() } }
    );

    res.json({
      success: true,
      message: 'Location updated',
      currentLocation: trip.currentLocation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating location',
      error: error.message
    });
  }
};
