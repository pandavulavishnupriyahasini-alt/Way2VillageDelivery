import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiPackage, FiCheck, FiTruck, FiMapPin, FiPhone, FiArrowLeft } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import MapComponent from '../components/MapComponent';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await ordersAPI.getOne(orderId);
      setOrder(response.data.order);
    } catch (error) {
      toast.error('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    const steps = ['pending', 'accepted', 'picked_up', 'in_transit', 'delivered'];
    return steps.indexOf(status);
  };

  const statusSteps = [
    { status: 'pending', label: 'Order Placed', icon: <FiPackage /> },
    { status: 'accepted', label: 'Accepted', icon: <FiCheck /> },
    { status: 'picked_up', label: 'Picked Up', icon: <FiPackage /> },
    { status: 'in_transit', label: 'In Transit', icon: <FiTruck /> },
    { status: 'delivered', label: 'Delivered', icon: <FiMapPin /> },
  ];

  if (loading) return <LoadingSpinner fullScreen />;

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">Order not found</p>
          <Link to="/dashboard" className="btn-primary mt-4 inline-block">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = getStatusStep(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          to="/dashboard"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <FiArrowLeft className="mr-2" /> Back to Dashboard
        </Link>

        {/* Order Header */}
        <div className="card p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
              <p className="text-gray-600">
                Ordered on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary-600">
                ₹{(order.totalAmount + order.deliveryFee).toFixed(2)}
              </p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
              }`}>
                {order.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
              </span>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-semibold mb-6">Order Status</h2>
          
          {isCancelled ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiPackage className="text-red-600" size={32} />
              </div>
              <p className="text-red-600 font-semibold">Order Cancelled</p>
            </div>
          ) : (
            <div className="relative">
              {/* Progress Bar */}
              <div className="absolute top-6 left-6 right-6 h-1 bg-gray-200 rounded">
                <div
                  className="h-full bg-primary-600 rounded transition-all duration-500"
                  style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                />
              </div>

              {/* Steps */}
              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= currentStep;
                  const isCurrent = index === currentStep;

                  return (
                    <div key={step.status} className="flex flex-col items-center">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center z-10 transition-all ${
                          isCompleted
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-400'
                        } ${isCurrent ? 'ring-4 ring-primary-100' : ''}`}
                      >
                        {step.icon}
                      </div>
                      <p className={`mt-2 text-sm font-medium ${
                        isCompleted ? 'text-primary-600' : 'text-gray-400'
                      }`}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Map Section */}
        {order.currentLocation && (
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Live Location</h2>
            <MapComponent
              center={{
                lat: order.currentLocation.lat,
                lng: order.currentLocation.lng
              }}
              zoom={12}
              markers={[
                {
                  position: {
                    lat: order.currentLocation.lat,
                    lng: order.currentLocation.lng
                  },
                  title: 'Current Location',
                  description: `Last updated: ${new Date(order.currentLocation.updatedAt).toLocaleTimeString()}`
                }
              ]}
            />
          </div>
        )}

        {/* Delivery Person */}
        {order.assignedTo && (
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Delivery Partner</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <FiTruck className="text-primary-600" size={24} />
                </div>
                <div>
                  <p className="font-medium">{order.assignedTo.name}</p>
                  <p className="text-sm text-gray-600">{order.deliveryType === 'traveller' ? 'Community Traveller' : 'Delivery Boy'}</p>
                </div>
              </div>
              <a
                href={`tel:${order.assignedTo.phone}`}
                className="btn-outline py-2 px-4 flex items-center"
              >
                <FiPhone className="mr-2" /> Call
              </a>
            </div>
          </div>
        )}
</div>
 </div>
 )}
 export default OrderTracking;