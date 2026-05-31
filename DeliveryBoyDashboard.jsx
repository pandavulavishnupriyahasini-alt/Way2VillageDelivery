import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiPackage, FiNavigation, FiCheck, FiPhone, FiMapPin } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';

const DeliveryBoyDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await ordersAPI.getDeliveryOrders(params);
      setOrders(response.data.orders);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await ordersAPI.updateStatus(orderId, { status });
      toast.success('Status updated successfully!');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      accepted: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      in_transit: 'bg-yellow-100 text-yellow-800',
      delivered: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getNextStatus = (currentStatus) => {
    const flow = {
      accepted: 'picked_up',
      picked_up: 'in_transit',
      in_transit: 'delivered',
    };
    return flow[currentStatus];
  };

  const getNextStatusLabel = (currentStatus) => {
    const labels = {
      accepted: 'Mark as Picked Up',
      picked_up: 'Start Delivery',
      in_transit: 'Mark as Delivered',
    };
    return labels[currentStatus];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Delivery Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage your assigned deliveries</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pending', value: orders.filter(o => o.status === 'accepted').length, color: 'blue' },
            { label: 'Picked Up', value: orders.filter(o => o.status === 'picked_up').length, color: 'purple' },
            { label: 'In Transit', value: orders.filter(o => o.status === 'in_transit').length, color: 'yellow' },
            { label: 'Delivered', value: orders.filter(o => o.status === 'delivered').length, color: 'green' },
          ].map((stat, index) => (
            <div key={index} className="card p-4 text-center">
              <p className={`text-2xl font-bold text-${stat.color}-600`}>{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
          {['all', 'accepted', 'picked_up', 'in_transit', 'delivered'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card p-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold">{order.orderNumber}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-3">
                      <p className="font-medium">{order.customer?.name}</p>
                      <a
                        href={`tel:${order.customer?.phone}`}
                        className="flex items-center text-sm text-primary-600 mt-1"
                      >
                        <FiPhone className="mr-1" /> {order.customer?.phone}
                      </a>
                    </div>

                    {/* Delivery Address */}
                    <div className="flex items-start space-x-2 text-sm text-gray-600">
                      <FiMapPin className="mt-0.5 text-primary-600" />
                      <div>
                        <p>{order.deliveryAddress.street}</p>
                        <p>
                          {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                        </p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 mb-1">Items:</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, index) => (
                          <span key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {item.product?.name} × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="font-semibold text-lg">
                      ₹{(order.totalAmount + order.deliveryFee).toFixed(2)}
                    </span>
                    {order.status !== 'delivered' && getNextStatus(order.status) && (
                      <button
                        onClick={() => handleUpdateStatus(order._id, getNextStatus(order.status))}
                        className="btn-primary py-2 px-4 text-sm flex items-center"
                      >
                        <FiCheck className="mr-1" />
                        {getNextStatusLabel(order.status)}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {orders.length === 0 && (
              <div className="text-center py-12">
                <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No orders found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryBoyDashboard;
