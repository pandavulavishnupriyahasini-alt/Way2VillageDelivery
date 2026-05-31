import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productsAPI, ordersAPI, tripsAPI, getImageUrl, DEFAULT_IMAGE } from '../services/api';
import { toast } from 'react-toastify';
import {
  FiPackage, FiTruck, FiMapPin, FiShoppingCart, FiClock, FiCheck, FiX,
  FiSearch, FiFilter, FiPlus, FiMinus, FiTrash2
} from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';

const UserDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [trips, setTrips] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState({
    deliveryType: 'traveller',
    street: '',
    city: '',
    state: '',
    pincode: '',
    tripId: '',
  });

  useEffect(() => {
    fetchData();
  }, [activeTab, searchQuery, selectedCategory]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const params = {};
        if (searchQuery) params.search = searchQuery;
        if (selectedCategory) params.category = selectedCategory;

        const [productsRes, categoriesRes] = await Promise.all([
          productsAPI.getAll(params),
          productsAPI.getCategories()
        ]);
        setProducts(productsRes.data.products);
        setCategories(categoriesRes.data.categories);
      } else if (activeTab === 'orders') {
        const response = await ordersAPI.getMyOrders();
        setOrders(response.data.orders);
      } else if (activeTab === 'trips') {
        const response = await tripsAPI.getAll();
        setTrips(response.data.trips);
      }
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find((item) => item.product._id === product._id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
    toast.success('Added to cart');
  };

  const updateCartQuantity = (productId, change) => {
    setCart(
      cart
        .map((item) =>
          item.product._id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + change) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.product._id !== productId));
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (!deliveryDetails.street || !deliveryDetails.city || !deliveryDetails.state || !deliveryDetails.pincode) {
      toast.error('Please fill in delivery address');
      return;
    }

    try {
      const orderData = {
        items: cart.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        })),
        deliveryType: deliveryDetails.deliveryType,
        deliveryAddress: {
          street: deliveryDetails.street,
          city: deliveryDetails.city,
          state: deliveryDetails.state,
          pincode: deliveryDetails.pincode,
        },
        tripId: deliveryDetails.tripId || undefined,
      };

      const response = await ordersAPI.create(orderData);
      toast.success('Order placed successfully!');
      setCart([]);
      setShowCheckout(false);
      setActiveTab('orders');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      in_transit: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}!</h1>
          <p className="text-gray-600 mt-1">Manage your orders and explore products</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b">
          {[
            { id: 'products', label: 'Products', icon: <FiPackage /> },
            { id: 'orders', label: 'My Orders', icon: <FiTruck /> },
            { id: 'trips', label: 'Available Trips', icon: <FiMapPin /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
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

        {/* Cart Summary */}
        {cart.length > 0 && !showCheckout && (
          <div className="card p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <FiShoppingCart className="text-primary-600" size={24} />
              <span className="font-medium">
                {cart.length} item(s) in cart - ₹{getCartTotal().toFixed(2)}
              </span>
            </div>
            <button
              onClick={() => setShowCheckout(true)}
              className="btn-primary py-2 px-4"
            >
              Checkout
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <LoadingSpinner />
        ) : showCheckout ? (
          /* Checkout Form */
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-6">Checkout</h2>

            {/* Cart Items */}
            <div className="mb-6">
              <h3 className="font-medium mb-3">Order Items</h3>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.product._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <img
                        src={getImageUrl(item.product.image)}
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = DEFAULT_IMAGE;
                        }}
                      />
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-gray-600">₹{item.product.price} × {item.quantity}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateCartQuantity(item.product._id, -1)}
                        className="p-1 rounded hover:bg-gray-200"
                      >
                        <FiMinus size={16} />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product._id, 1)}
                        className="p-1 rounded hover:bg-gray-200"
                      >
                        <FiPlus size={16} />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product._id)}
                        className="p-1 text-red-500 rounded hover:bg-red-50 ml-2"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between font-semibold">
                <span>Total:</span>
                <span>₹{getCartTotal().toFixed(2)}</span>
              </div>
            </div>

            {/* Delivery Type */}
            <div className="mb-6">
              <h3 className="font-medium mb-3">Delivery Type</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setDeliveryDetails({ ...deliveryDetails, deliveryType: 'traveller' })}
                  className={`p-4 rounded-lg border-2 text-left ${
                    deliveryDetails.deliveryType === 'traveller'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200'
                  }`}
                >
                  <FiTruck className={`mb-2 ${deliveryDetails.deliveryType === 'traveller' ? 'text-primary-600' : 'text-gray-400'}`} size={24} />
                  <p className="font-medium">Traveller Delivery</p>
                  <p className="text-sm text-gray-600">₹30 - Delivered via community travellers</p>
                </button>
                <button
                  onClick={() => setDeliveryDetails({ ...deliveryDetails, deliveryType: 'fast_delivery' })}
                  className={`p-4 rounded-lg border-2 text-left ${
                    deliveryDetails.deliveryType === 'fast_delivery'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200'
                  }`}
                >
                  <FiClock className={`mb-2 ${deliveryDetails.deliveryType === 'fast_delivery' ? 'text-primary-600' : 'text-gray-400'}`} size={24} />
                  <p className="font-medium">Fast Delivery</p>
                  <p className="text-sm text-gray-600">₹50 - Dedicated delivery agent</p>
                </button>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="mb-6">
              <h3 className="font-medium mb-3">Delivery Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Street Address"
                  value={deliveryDetails.street}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, street: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={deliveryDetails.city}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, city: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={deliveryDetails.state}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, state: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={deliveryDetails.pincode}
                  onChange={(e) => setDeliveryDetails({ ...deliveryDetails, pincode: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={() => setShowCheckout(false)}
                className="btn-outline flex-1"
              >
                Back to Shopping
              </button>
              <button
                onClick={handlePlaceOrder}
                className="btn-primary flex-1"
              >
                Place Order - ₹{(getCartTotal() + (deliveryDetails.deliveryType === 'fast_delivery' ? 50 : 30)).toFixed(2)}
              </button>
            </div>
          </div>
        ) : activeTab === 'products' ? (
          /* Products Tab */
          <div>
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field md:w-48"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div key={product._id} className="card overflow-hidden group">
                  <div className="relative h-48 bg-gray-100">
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_IMAGE;
                      }}
                    />
                    {product.stock <= 5 && product.stock > 0 && (
                      <span className="absolute top-2 right-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded">
                        Only {product.stock} left
                      </span>
                    )}
                    {product.stock === 0 && (
                      <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        Out of Stock
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-xs text-primary-600 font-medium uppercase">
                      {product.category}
                    </span>
                    <h3 className="font-semibold mt-1 line-clamp-1">{product.name}</h3>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-lg font-bold text-primary-600">
                        ₹{product.price}
                      </span>
                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                        className="btn-primary py-2 px-4 text-sm disabled:opacity-50"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {products.length === 0 && (
              <div className="text-center py-12">
                <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No products found</p>
              </div>
            )}
          </div>
        ) : activeTab === 'orders' ? (
          /* Orders Tab */
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold">{order.orderNumber}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{(order.totalAmount + order.deliveryFee).toFixed(2)}</p>
                    <p className="text-sm text-gray-600">{order.items.length} item(s)</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <div className="flex flex-wrap gap-4">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <img
                          src={getImageUrl(item.product?.image)}
                          alt={item.product?.name}
                          className="w-10 h-10 object-cover rounded"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = DEFAULT_IMAGE;
                          }}
                        />
                        <span className="text-sm">{item.product?.name} × {item.quantity}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <span className="text-sm text-gray-600">+{order.items.length - 3} more</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/order/${order._id}/track`}
                    className="btn-outline py-2 px-4 text-sm"
                  >
                    Track Order
                  </Link>
                  {order.paymentStatus === 'pending' && (
                    <Link
                      to={`/payment/${order._id}`}
                      className="btn-primary py-2 px-4 text-sm"
                    >
                      Pay Now
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {orders.length === 0 && (
              <div className="text-center py-12">
                <FiPackage className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No orders yet</p>
                <button
                  onClick={() => setActiveTab('products')}
                  className="btn-primary mt-4"
                >
                  Start Shopping
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Trips Tab */
          <div className="space-y-4">
            {trips.map((trip) => (
              <div key={trip._id} className="card p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center space-x-2 text-primary-600">
                      <FiMapPin />
                      <span className="font-medium">{trip.fromLocation.city}</span>
                      <span>→</span>
                      <span className="font-medium">{trip.toLocation.city}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(trip.departureDate).toLocaleDateString('en-IN')} at {trip.departureTime}
                    </p>
                    <p className="text-sm text-gray-600">
                      Traveller: {trip.traveller?.name} {trip.traveller?.isVerified && '✓'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {trip.availableCapacity - trip.usedCapacity} kg available
                    </p>
                    <p className="text-sm text-gray-600">₹{trip.pricePerKg}/kg</p>
                  </div>
                </div>
              </div>
            ))}

            {trips.length === 0 && (
              <div className="text-center py-12">
                <FiMapPin className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600">No trips available</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
