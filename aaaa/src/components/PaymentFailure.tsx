import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, RefreshCw, ArrowLeft, Phone, Mail, CreditCard } from 'lucide-react';

const PaymentFailure: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get error details from URL params
  const errorCode = searchParams.get('error_code');
  const errorMessage = searchParams.get('error_message');
  const orderId = searchParams.get('order_id');

  const handleRetryPayment = () => {
    // Go back to checkout
    navigate('/checkout');
  };

  const handleBackToCart = () => {
    navigate('/cart');
  };

  const handleContactSupport = () => {
    // Open support contact
    window.open('tel:+911234567890');
  };

  const getErrorMessage = (code: string | null) => {
    switch (code) {
      case 'PAYMENT_CANCELLED':
        return 'Payment was cancelled by user';
      case 'PAYMENT_FAILED':
        return 'Payment failed due to technical issue';
      case 'INSUFFICIENT_FUNDS':
        return 'Insufficient funds in your account';
      case 'CARD_DECLINED':
        return 'Your card was declined by the bank';
      case 'NETWORK_ERROR':
        return 'Network error occurred during payment';
      default:
        return errorMessage || 'Payment could not be processed';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-8 text-center">
          {/* Error Icon */}
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="h-16 w-16 text-red-600" />
          </div>
          
          {/* Error Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Failed</h1>
          <p className="text-lg text-gray-600 mb-8">
            {getErrorMessage(errorCode)}
          </p>
          
          {/* Error Details */}
          {(errorCode || orderId) && (
            <div className="bg-red-50 rounded-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center justify-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Details
              </h3>
              <div className="text-left space-y-2">
                {orderId && (
                  <div className="flex justify-between">
                    <span className="text-red-700">Order ID:</span>
                    <span className="font-semibold text-red-800">{orderId}</span>
                  </div>
                )}
                {errorCode && (
                  <div className="flex justify-between">
                    <span className="text-red-700">Error Code:</span>
                    <span className="font-semibold text-red-800">{errorCode}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-red-700">Time:</span>
                  <span className="font-semibold text-red-800">{new Date().toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Possible Solutions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">Possible Solutions</h3>
            <div className="text-left space-y-2 text-blue-700">
              <p>• Check your internet connection</p>
              <p>• Verify your card/account balance</p>
              <p>• Try a different payment method</p>
              <p>• Contact your bank if card was declined</p>
              <p>• Clear browser cache and try again</p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <button
              onClick={handleRetryPayment}
              className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Payment</span>
            </button>
            
            <button
              onClick={handleBackToCart}
              className="flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Cart</span>
            </button>
            
            <button
              onClick={handleContactSupport}
              className="flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              <Phone className="h-4 w-4" />
              <span>Contact Support</span>
            </button>
          </div>

          {/* Support Information */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Need Help?</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center justify-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>Call: +91 12345 67890</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>Email: support@medicare.com</span>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Our support team is available 24/7 to help you
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;

