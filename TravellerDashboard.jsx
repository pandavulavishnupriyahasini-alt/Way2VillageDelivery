import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tripsAPI, ordersAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
  FiMapPin, FiCalendar, FiClock, FiPackage, FiPlus, FiNavigation,
  FiCheck, FiX, FiAlertCircle
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import MapComponent from '../components/MapComponent';

const TravellerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('trips');
  const [trips, setTrips] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTripForm, setShowTripForm] = useState(false);
  const [tripForm, setTripForm] = useState({
    fromAddress: '',
    fromCity: '',
    fromState: '',
    fromLat: '',
    fromLng: '',
    toAddress: '',
    toCity: '',
    toState: '',
    toLat: '',
    toLng: '',
    departureDate: '',
    departureTime: '',
    availableCapacity: '',
    pricePerKg: '10',
    vehicleType: 'car',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'trips') {
        const response = await tripsAPI.getMyTrips();
        setTrips(response.data.trips);
      } else if (activeTab === 'available') {
        // Fetch pending orders that can be picked up
        const response = await ordersAPI.getRouteOrders({ tripId: 'all' });
        setPendingOrders(response.data.orders);
      } else if (activeTab === 'deliveries') {
        const response = await ordersAPI.getDeliveryOrders();
        setAssignedOrders(response.data.orders);
      }
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    try {
      const tripData = {
        fromLocation: {
          address: tripForm.fromAddress,
          city: tripForm.fromCity,
          state: tripForm.fromState,
          coordinates: {
            lat: parseFloat(tripForm.fromLat) || 20.5937,
            lng: parseFloat(tripForm.fromLng) || 78.9629,
          },
        },
        toLocation: {
          address: tripForm.toAddress,
          city: tripForm.toCity,
          state: tripForm.toState,
          coordinates: {
            lat: parseFloat(tripForm.toLat) || 20.5937,
            lng: parseFloat(tripForm.toLng) || 78.9629,
          },
        },
        departureDate: tripForm.departureDate,
        departureTime: tripForm.departureTime,
        availableCapacity: parseFloat(tripForm.availableCapacity),
        pricePerKg: parseFloat(tripForm.pricePerKg),
        vehicleType: tripForm.vehicleType,
        notes: tripForm.notes,
      };

      await tripsAPI.create(tripData);
      toast.success('Trip created successfully!');
      setShowTripForm(false);
      setTripForm({
        fromAddress: '', fromCity: '', fromState: '', fromLat: '', fromLng: '',
        toAddress: '', toCity: '', toState: '', toLat: '', toLng: '',
        departureDate: '', departureTime: '', availableCapacity: '',
        pricePerKg: '10', vehicleType: 'car', notes: '',
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create trip');
    }
  };

  const handleAcceptOrder = async (orderId, tripId) => {
    try {
      await ordersAPI.accept(orderId, { tripId });
      toast.success('Order accepted!');
      fetchData();
    } catch (error) {
      toast.error('Failed to accept order');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await ordersAPI.updateStatus(orderId, { status });
      toast.success('Status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleStartTrip = async (tripId) => {
    try {
      await tripsAPI.updateStatus(tripId, { status: 'in_progress' });
      toast.success('Trip started!');
      fetchData();
    } catch (error) {
      toast.error('Failed to start trip');
    }
  };

  const handleCompleteTrip = async (tripId) => {
    try {
      await tripsAPI.updateStatus(tripId, { status: 'completed' });
      toast.success('Trip completed!');
      fetchData();
    } catch (error) {
      toast.error('Failed to complete trip');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (!user?.isVerified) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <Alert
            type="warning"
            message="Your account is pending verification. You'll be able to post trips and accept deliveries once an admin verifies your Aadhar documents."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Traveller Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your trips and deliveries</p>
          </div>
          <button
            onClick={() => setShowTripForm(true)}
            className="btn-primary mt-4 md:mt-0 flex items-center"
          >
            <FiPlus className="mr-2" /> Post New Trip
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b overflow-x-auto">
          {[
            { id: 'trips', label: 'My Trips', icon: <FiMapPin /> },
            { id: 'available', label: 'Available Orders', icon: <FiPackage /> },
            { id: 'deliveries', label: 'My Deliveries', icon: <FiNavigation /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Trip Form Modal */}
        {showTripForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Post New Trip</h2>
                  <button
                    onClick={() => setShowTripForm(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateTrip} className="space-y-6">
                  {/* From Location */}
                  <div>
                    <h3 className="font-medium mb-3 flex items-center">
                      <FiMapPin className="mr-2 text-green-600" /> From Location
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Address"
                        value={tripForm.fromAddress}
                        onChange={(e) => setTripForm({ ...tripForm, fromAddress: e.target.value })}
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        placeholder="City"
                        value={tripForm.fromCity}
                        onChange={(e) => setTripForm({ ...tripForm, fromCity: e.target.value })}
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={tripForm.fromState}
                        onChange={(e) => setTripForm({ ...tripForm, fromState: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  {/* To Location */}
                  <div>
                    <h3 className="font-medium mb-3 flex items-center">
                      <FiMapPin className="mr-2 text-red-600" /> To Location
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Address"
                        value={tripForm.toAddress}
                        onChange={(e) => setTripForm({ ...tripForm, toAddress: e.target.value })}
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        placeholder="City"
                        value={tripForm.toCity}
                        onChange={(e) => setTripForm({ ...tripForm, toCity: e.target.value })}
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={tripForm.toState}
                        onChange={(e) => setTripForm({ ...tripForm, toState: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  {/* Trip Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Departure Date</label>
                      <input
                        type="date"
                        value={tripForm.departureDate}
                        onChange={(e) => setTripForm({ ...tripForm, departureDate: e.target.value })}
                        className="input-field"
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="label">Departure Time</label>
                      <input
                        type="time"
                        value={tripForm.departureTime}
                        onChange={(e) => setTripForm({ ...tripForm, departureTime: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="label">Available Capacity (kg)</label>
                      <input
                        type="number"
                        value={tripForm.availableCapacity}
                        onChange={(e) => setTripForm({ ...tripForm, availableCapacity: e.target.value })}
                        className="input-field"
                        required
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="label">Price per kg (₹)</label>
                      <input
                        type="number"
                        value={tripForm.pricePerKg}
                        onChange={(e) => setTripForm({ ...tripForm, pricePerKg: e.target.value })}
                        className="input-field"
                        required
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="label">Vehicle Type</label>
                      <select
                        value={tripForm.vehicleType}
                        onChange={(e) => setTripForm({ ...tripForm, vehicleType: e.target.value })}
                        className="input-field"
                      >
                        <option value="bike">Bike</option>
                        <option value="car">Car</option>
                        <option value="van">Van</option>
                        <option value="truck">Truck</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label">Notes (Optional)</label>
                    <textarea
                      value={tripForm.notes}
                      onChange={(e) => setTripForm({ ...tripForm, notes: e.target.value })}
                      className="input-field"
                      rows={3}
                      placeholder="Any additional information about your trip..."
                    />
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setShowTripForm(false)}
                      className="btn-outline flex-1"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary flex-1">
                      Post Trip
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <LoadingSpinner />
        ) : activeTab === 'trips' ? (
          <div className="space-y-4">
            {trips.map((trip) => (
              <div key={trip._id} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trip.status)}`}>
                        {trip.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500">{trip.vehicleType}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-lg font-semibold">
                      <FiMapPin className="text-green-600" />
                      <span>{trip.fromLocation.city}</span>
                      <span className="text-gray-400">→</span>
                      <FiMapPin className="text-red-600" />
                      <span>{trip.toLocation.city}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                      <span className="flex items-center">
                        <FiCalendar className="mr-1" />
                        {new Date(trip.departureDate).toLocaleDateString('en-IN')}
                      </span>
                      <span className="flex items-center">
                        <FiClock className="mr-1" />
                        {trip.departureTime}
                      </span>
                      <span>
                        Capacity: {trip.availableCapacity - trip.usedCapacity}/{trip.availableCapacity} kg
                      </span>
                      <span>₹{trip.pricePerKg}/kg</span>
                    </div>
                    {trip.orders && trip.orders.length > 0 && (
                      <div className="mt-3">
                        <span className="text-sm text-gray-600">
                          {trip.orders.length} order(s) assigned
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {trip.status === 'scheduled' && (
                      <button
                        onClick={() => handleStartTrip(trip._id)}
                        className="btn-primary py-2 px-4 text-sm"
                      >
                        Start Trip
                      </button>
                    )}
                    {trip.status === 'in_progress' && (
                      <button
                        onClick={() => handleCompleteTrip(trip._id)}
                        className="btn-primary py-2 px-4 text-sm"
                      >
                        Complete Trip
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {trips.length === 0 && (
              <div className="text-center py-12">
                <FiMapPin className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No trips posted yet</p>
                <button
                  onClick={() => setShowTripForm(true)}
                  className="btn-primary mt-4"
                >
                  Post Your First Trip
                </button>
              </div>
            )}
          </div>
        ) : activeTab === 'available' ? (
          <div className="space-y-4">
            {pendingOrders.map((order) => (
              <div key={order._id} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Delivery to: {order.deliveryAddress.city}, {order.deliveryAddress.state}
                    </p>
                    <p className="text-sm text-gray-600">
                      Customer: {order.customer?.name} ({order.customer?.phone})
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {order.items.map((item, index) => (
                        <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {item.product?.name} × {item.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-semibold">₹{order.totalAmount}</span>
                    <button
                      onClick={() => handleAcceptOrder(order._id)}
                      className="btn-primary py-2 px-4 text-sm flex items-center"
                    >
                      <FiCheck className="mr-1" /> Accept
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {pendingOrders.length === 0 && (
              <div className="text-center py-12">
                <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No pending orders available</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {assignedOrders.map((order) => (
              <div key={order._id} className="card p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold">{order.orderNumber}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {order.deliveryAddress.street}, {order.deliveryAddress.city}
                    </p>
                    <p className="text-sm text-gray-600">
                      Customer: {order.customer?.name} ({order.customer?.phone})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.status === 'accepted' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id, 'picked_up')}
                        className="btn-outline py-2 px-4 text-sm"
                      >
                        Mark Picked Up
                      </button>
                    )}
                    {order.status === 'picked_up' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id, 'in_transit')}
                        className="btn-outline py-2 px-4 text-sm"
                      >
                        Start Delivery
                      </button>
                    )}
                    {order.status === 'in_transit' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id, 'delivered')}
                        className="btn-primary py-2 px-4 text-sm"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {assignedOrders.length === 0 && (
              <div className="text-center py-12">
                <FiNavigation className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No deliveries assigned yet</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TravellerDashboard;
