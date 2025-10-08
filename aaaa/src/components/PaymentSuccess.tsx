import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Download, Home, Package, CreditCard, Calendar, User } from 'lucide-react';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get payment details from URL params
  const paymentId = searchParams.get('payment_id');
  const orderId = searchParams.get('order_id');
  const amount = searchParams.get('amount');

  useEffect(() => {
    // Clear cart after successful payment
    localStorage.removeItem('cartItems');
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  }, []);

  const handleDownloadInvoice = () => {
    // Generate and download invoice
    alert('Invoice download will be implemented with backend integration');
  };

  const handleTrackOrder = () => {
    navigate('/orders');
  };

  const handleContinueShopping = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-xl border border-green-200 p-8 text-center">
          {/* Success Icon */}
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
          
          {/* Success Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
          <p className="text-lg text-gray-600 mb-8">
            Your payment has been processed successfully. Your order will be delivered soon.
          </p>
          
          {/* Payment Details */}
          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center justify-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Payment Details
            </h3>
            <div className="grid grid-cols-2 gap-4 text-left">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Payment ID</p>
                  <p className="font-semibold text-gray-900">{paymentId || 'PAY_' + Date.now()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold text-blue-600">{orderId || 'ORD_' + Date.now()}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Amount Paid</p>
                  <p className="font-semibold text-green-600">₹{amount || '1888'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Date</p>
                  <p className="font-semibold text-gray-900">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <Package className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-800">Order Status</h3>
            </div>
            <p className="text-blue-700 mb-2">✅ Payment Confirmed</p>
            <p className="text-blue-700 mb-2">📦 Order Being Prepared</p>
            <p className="text-blue-700">🚚 Estimated Delivery: 2-3 Business Days</p>
          </div>

          {/* Next Steps */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold text-yellow-800 mb-3">What's Next?</h3>
            <div className="text-left space-y-2 text-yellow-700">
              <p className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>You'll receive order confirmation via SMS & Email</span>
              </p>
              <p className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>Track your order in real-time</span>
              </p>
              <p className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>Our delivery partner will contact you</span>
              </p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={handleDownloadInvoice}
              className="flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <Download className="h-4 w-4" />
              <span>Download Invoice</span>
            </button>
            
            <button
              onClick={handleTrackOrder}
              className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <Package className="h-4 w-4" />
              <span>Track Order</span>
            </button>
            
            <button
              onClick={handleContinueShopping}
              className="flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <Home className="h-4 w-4" />
              <span>Continue Shopping</span>
            </button>
          </div>

          {/* Support Contact */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Need help? Contact our support team at 
              <a href="tel:+911234567890" className="text-blue-600 hover:text-blue-800 ml-1">+91 12345 67890</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

