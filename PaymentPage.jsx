import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ordersAPI, paymentsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiCreditCard, FiCheckCircle, FiLoader } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await ordersAPI.getOne(orderId);
        setOrder(response.data.order);
      } catch (error) {
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const handleRazorpayPayment = async () => {
    if (!order) return;
    setPaying(true);

    try {
      const { data } = await paymentsAPI.createRazorpayOrder({ orderId });
      const { order: razorpayOrder, key } = data;

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Unable to load Razorpay checkout script.');
        return;
      }

      const options = {
        key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Way2VillageDelivery',
        description: `Payment for ${order.orderNumber}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await paymentsAPI.verifyRazorpay({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            });
            toast.success('Payment successful!');
            navigate(`/order/${orderId}/track`);
          } catch (verifyError) {
            toast.error(verifyError.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: order.customerName || '',
          email: order.customerEmail || '',
          contact: order.customerPhone || '',
        },
        theme: {
          color: '#16a34a',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to initialize payment');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <FiCreditCard className="mx-auto text-primary-600 mb-4" size={42} />
          <h2 className="text-2xl font-semibold mb-4">Order not found</h2>
          <p className="text-gray-600 mb-6">We could not find the payment order you are looking for.</p>
          <Link to="/dashboard" className="btn-primary inline-flex items-center justify-center px-6 py-3">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const amountToPay = order.totalAmount + order.deliveryFee;
  const isPaid = order.paymentStatus === 'paid';

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center text-gray-600 hover:text-gray-900"
            >
              <FiArrowLeft className="mr-2" /> Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">Complete Your Payment</h1>
            <p className="text-gray-600 mt-2">Pay for your order and track delivery in real-time.</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Order</p>
            <p className="text-lg font-semibold text-gray-900">{order.orderNumber}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-3">Payment Summary</h2>
              <div className="space-y-3 text-gray-700">
                <div className="flex justify-between">
                  <span>Order Total</span>
                  <span>₹{order.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{order.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-semibold text-gray-900">
                  <span>Payable Amount</span>
                  <span>₹{amountToPay.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl bg-gray-50 p-6 border border-dashed border-primary-200">
                <h3 className="text-lg font-semibold mb-2">Payment Status</h3>
                <p className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                  isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {isPaid ? <FiCheckCircle /> : <FiCreditCard />}
                  {isPaid ? 'Already Paid' : 'Pending Payment'}
                </p>
              </div>

              <div className="rounded-3xl bg-white p-6 border border-gray-200">
                <h3 className="text-lg font-semibold mb-4">Pay with Razorpay</h3>
                <p className="text-gray-600 mb-6">
                  Use secure Razorpay checkout to complete your payment instantly.
                </p>
                <button
                  type="button"
                  onClick={handleRazorpayPayment}
                  disabled={isPaid || paying}
                  className="btn-primary w-full flex items-center justify-center gap-3 py-3 disabled:opacity-50"
                >
                  {paying ? (
                    <>
                      <FiLoader className="animate-spin" /> Processing...
                    </>
                  ) : (
                    'Pay Now'
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-xl font-semibold mb-5">Order Details</h2>
            <div className="space-y-4 text-gray-700">
              <div>
                <p className="text-sm text-gray-500">Order Number</p>
                <p className="font-medium">{order.orderNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Delivery Type</p>
                <p className="font-medium capitalize">{order.deliveryType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="font-medium">Razorpay</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Order Date</p>
                <p className="font-medium">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Delivery Address</p>
                <p className="font-medium whitespace-pre-line">
                  {order.deliveryAddress?.street}, {order.deliveryAddress?.city}, {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
