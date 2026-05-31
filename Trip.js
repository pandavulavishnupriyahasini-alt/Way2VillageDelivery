const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  traveller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fromLocation: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  toLocation: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    }
  },
  waypoints: [{
    address: String,
    city: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }],
  departureDate: {
    type: Date,
    required: true
  },
  departureTime: {
    type: String,
    required: true
  },
  estimatedArrival: Date,
  availableCapacity: {
    type: Number,
    required: true,
    min: [0, 'Capacity cannot be negative']
  },
  usedCapacity: {
    type: Number,
    default: 0
  },
  pricePerKg: {
    type: Number,
    default: 10
  },
  vehicleType: {
    type: String,
    enum: ['bike', 'car', 'van', 'truck', 'other'],
    default: 'car'
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  orders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  }],
  currentLocation: {
    lat: Number,
    lng: Number,
    updatedAt: Date
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for location-based queries
tripSchema.index({ 'fromLocation.coordinates': '2dsphere' });
tripSchema.index({ 'toLocation.coordinates': '2dsphere' });

module.exports = mongoose.model('Trip', tripSchema);
