import React, { useState, useEffect } from 'react';
import { CreditCard, Smartphone, Wallet, Building2, QrCode, ArrowLeft, CheckCircle, Shield, Lock } from 'lucide-react';

interface PaymentGatewayProps {
  amount: number;
  orderId: string;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  };
  deliveryAddress?: {
    fullName: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
  };
  cartItems?: any[];
  onPaymentSuccess: (paymentData: any) => void;
  onPaymentError: (error: any) => void;
  onBack: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
    gtag: any;
  }
}

const PaymentGateway: React.FC<PaymentGatewayProps> = ({
  amount,
  orderId,
  customerInfo,
  deliveryAddress,
  cartItems = [],
  onPaymentSuccess,
  onPaymentError,
  onBack
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, success, failed
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    loadRazorpayScript();
  }, []);

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: CreditCard,
      description: 'Visa, Mastercard, RuPay',
      color: 'bg-blue-50 border-blue-200 text-blue-800'
    },
    {
      id: 'upi',
      name: 'UPI Payment',
      icon: Smartphone,
      description: 'Google Pay, PhonePe, Paytm',
      color: 'bg-green-50 border-green-200 text-green-800'
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: Building2,
      description: 'All major banks supported',
      color: 'bg-purple-50 border-purple-200 text-purple-800'
    },
    {
      id: 'wallet',
      name: 'Digital Wallets',
      icon: Wallet,
      description: 'Paytm, PhonePe, Amazon Pay',
      color: 'bg-orange-50 border-orange-200 text-orange-800'
    },
    {
      id: 'qr',
      name: 'QR Code',
      icon: QrCode,
      description: 'Scan & Pay with any UPI app',
      color: 'bg-indigo-50 border-indigo-200 text-indigo-800'
    }
  ];

  // Create Razorpay Order
  const createRazorpayOrder = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/medical-payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cartItems,
          totalAmount: amount,
          customerInfo: customerInfo,
          deliveryAddress: deliveryAddress || {
            fullName: customerInfo.name,
            address: 'Default Address',
            city: 'Default City',
            state: 'Default State',
            pincode: '123456'
          }
        })
      });

      const data = await response.json();
      
      if (data.success) {
        return data;
      } else {
        throw new Error(data.error || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error creating Razorpay order:', error);
      throw error as Error;
    }
  };

  // Verify Payment
  const verifyPayment = async (paymentData: any) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/medical-payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          razorpay_order_id: paymentData.razorpay_order_id,
          razorpay_payment_id: paymentData.razorpay_payment_id,
          razorpay_signature: paymentData.razorpay_signature,
          orderId: paymentData.orderId
        })
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error verifying payment:', error);
      throw error as Error;
    }
  };

  // Razorpay Integration
  const initiateRazorpayPayment = async (method: string) => {
    try {
      setIsProcessing(true);
      setPaymentStatus('processing');
      
      // Create order first
      const orderData = await createRazorpayOrder();
      setCurrentOrderId(orderData.order.id);
      
      const options = {
        key: orderData.key,
        amount: orderData.razorpayOrder.amount,
        currency: orderData.razorpayOrder.currency,
        name: 'MediCare Store',
        description: `Order #${orderData.order.orderNumber}`,
        order_id: orderData.razorpayOrder.id,
        prefill: {
          name: customerInfo.name,
          email: customerInfo.email,
          contact: customerInfo.phone
        },
        theme: {
          color: '#3B82F6'
        },
        method: {
          card: method === 'card',
          upi: method === 'upi',
          netbanking: method === 'netbanking',
          wallet: method === 'wallet'
        },
        handler: async function (response: any) {
          try {
            // Verify payment
            const verificationResult = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: orderData.order.id
            });

            if (verificationResult.success) {
              setIsProcessing(false);
              setPaymentStatus('success');
              onPaymentSuccess({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                method: method,
                amount: amount,
                orderData: verificationResult.order
              });
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            setIsProcessing(false);
            setPaymentStatus('failed');
            onPaymentError({
              error: (error as Error).message,
              method: method
            });
          }
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            setPaymentStatus('idle');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        setIsProcessing(false);
        setPaymentStatus('failed');
        onPaymentError({
          error: response.error,
          method: method
        });
      });

      rzp.open();
    } catch (error) {
      console.error('Error initiating payment:', error);
      setIsProcessing(false);
      setPaymentStatus('failed');
      onPaymentError({
        error: (error as Error).message,
        method: method
      });
    }
  };

  // UPI Payment Integration
  const initiateUPIPayment = async () => {
    if (!upiId.trim()) {
      alert('Please enter a valid UPI ID');
      return;
    }

    // Validate UPI ID format
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;
    if (!upiRegex.test(upiId)) {
      alert('Please enter a valid UPI ID format (e.g., yourname@paytm)');
      return;
    }

    await initiateRazorpayPayment('upi');
  };

  // Card Payment Integration
  const initiateCardPayment = async () => {
    if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
      alert('Please fill all card details');
      return;
    }

    // Validate card number (basic validation)
    const cardNumber = cardDetails.number.replace(/\s/g, '');
    if (cardNumber.length < 13 || cardNumber.length > 19) {
      alert('Please enter a valid card number');
      return;
    }

    // Validate expiry date
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(cardDetails.expiry)) {
      alert('Please enter expiry date in MM/YY format');
      return;
    }

    // Validate CVV
    if (cardDetails.cvv.length < 3 || cardDetails.cvv.length > 4) {
      alert('Please enter a valid CVV');
      return;
    }

    await initiateRazorpayPayment('card');
  };

  // QR Code Payment
  const generateQRPayment = async () => {
    try {
      setIsProcessing(true);
      
      // Create order first
      const orderData = await createRazorpayOrder();
      
      // Generate QR code data
      const qrData = {
        orderId: orderData.order.orderNumber,
        amount: amount,
        upiId: 'medicare@paytm', // Static UPI ID for demo
        merchantName: 'MediCare Store'
      };
      
      // Simulate QR code generation
      setTimeout(() => {
        setIsProcessing(false);
        // In real implementation, you would generate actual QR code
        alert(`QR Code Generated!\nOrder: ${qrData.orderId}\nAmount: ₹${qrData.amount}\nUPI ID: ${qrData.upiId}\n\nScan with any UPI app to complete payment.`);
      }, 2000);
      
    } catch (error) {
      console.error('Error generating QR payment:', error);
      setIsProcessing(false);
      onPaymentError({
        error: (error as Error).message,
        method: 'qr'
      });
    }
  };

  const handlePaymentMethod = async (method: string) => {
    setSelectedMethod(method);

    switch (method) {
      case 'card':
        // Don't auto-process, wait for user to fill card details
        break;
      case 'upi':
        // Don't auto-process, wait for user to enter UPI ID
        break;
      case 'netbanking':
        await initiateRazorpayPayment('netbanking');
        break;
      case 'wallet':
        await initiateRazorpayPayment('wallet');
        break;
      case 'qr':
        await generateQRPayment();
        break;
      default:
        break;
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Gateway</h1>
            <p className="text-gray-600">Choose your preferred payment method</p>
          </div>
        </div>

        {/* Payment Status Indicator */}
        {paymentStatus !== 'idle' && (
          <div className="mb-6">
            <div className={`p-4 rounded-lg border-l-4 ${
              paymentStatus === 'processing' 
                ? 'bg-blue-50 border-blue-500' 
                : paymentStatus === 'success' 
                ? 'bg-green-50 border-green-500' 
                : 'bg-red-50 border-red-500'
            }`}>
              <div className="flex items-center">
                <div className={`w-4 h-4 rounded-full mr-3 ${
                  paymentStatus === 'processing' 
                    ? 'bg-blue-500 animate-pulse' 
                    : paymentStatus === 'success' 
                    ? 'bg-green-500' 
                    : 'bg-red-500'
                }`}></div>
                <p className={`font-medium ${
                  paymentStatus === 'processing' 
                    ? 'text-blue-800' 
                    : paymentStatus === 'success' 
                    ? 'text-green-800' 
                    : 'text-red-800'
                }`}>
                  {paymentStatus === 'processing' && 'Processing payment...'}
                  {paymentStatus === 'success' && 'Payment successful!'}
                  {paymentStatus === 'failed' && 'Payment failed. Please try again.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Methods */}
          <div className="lg:col-span-2">
            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-6">
              
              {!selectedMethod ? (
                /* Payment Method Selection */
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Select Payment Method</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon;
                      return (
                        <button
                          key={method.id}
                          onClick={() => handlePaymentMethod(method.id)}
                          disabled={isProcessing}
                          className={`p-6 border-2 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg ${method.color} hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          <div className="flex items-center space-x-4">
                            <Icon className="h-8 w-8" />
                            <div className="text-left">
                              <h3 className="font-semibold text-lg">{method.name}</h3>
                              <p className="text-sm opacity-80">{method.description}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : selectedMethod === 'card' ? (
                /* Card Payment Form */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Card Details</h2>
                    <button
                      onClick={() => setSelectedMethod('')}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Change Method
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                      <input
                        type="text"
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({...cardDetails, number: formatCardNumber(e.target.value)})}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                        <input
                          type="text"
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                          placeholder="123"
                          maxLength={4}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                        placeholder="Enter name as on card"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <button
                      onClick={initiateCardPayment}
                      disabled={isProcessing}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isProcessing ? 'Processing...' : `Pay ₹${amount}`}
                    </button>
                  </div>
                </div>
              ) : selectedMethod === 'upi' ? (
                /* UPI Payment Form */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">UPI Payment</h2>
                    <button
                      onClick={() => setSelectedMethod('')}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Change Method
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Enter UPI ID</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@paytm"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h3 className="font-semibold text-green-800 mb-2">Popular UPI Apps</h3>
                      <div className="grid grid-cols-3 gap-3">
                        {['Google Pay', 'PhonePe', 'Paytm', 'Amazon Pay', 'BHIM', 'PayZapp'].map((app) => (
                          <div key={app} className="text-center p-2 bg-white rounded-lg border border-green-200">
                            <p className="text-xs text-green-700 font-medium">{app}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <button
                      onClick={initiateUPIPayment}
                      disabled={isProcessing || !upiId.trim()}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isProcessing ? 'Processing...' : `Pay ₹${amount} via UPI`}
                    </button>
                  </div>
                </div>
              ) : selectedMethod === 'qr' ? (
                /* QR Code Payment */
                <div className="text-center">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Scan QR Code</h2>
                    <button
                      onClick={() => setSelectedMethod('')}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Change Method
                    </button>
                  </div>
                  
                  <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-gray-300 mb-6">
                    {isProcessing ? (
                      <div className="flex flex-col items-center space-y-4">
                        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-600">Generating QR Code...</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <QrCode className="h-32 w-32 text-gray-400 mx-auto" />
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Scan with any UPI App</h3>
                          <p className="text-gray-600">Amount: ₹{amount}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>• Open any UPI app on your phone</p>
                    <p>• Scan the QR code above</p>
                    <p>• Complete the payment</p>
                  </div>
                </div>
              ) : (
                /* Processing State */
                <div className="text-center py-12">
                  <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
                  <p className="text-gray-600">Please wait while we redirect you to the payment gateway...</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Payment Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID</span>
                  <span className="font-semibold text-blue-600">#{currentOrderId || orderId}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount</span>
                  <span className="font-semibold">₹{amount}</span>
                </div>
                
                <hr className="border-gray-200" />
                
                <div className="flex justify-between text-lg">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-bold text-blue-600">₹{amount}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Customer Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{customerInfo.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{customerInfo.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{customerInfo.phone}</span>
                  </div>
                </div>
              </div>

              {/* Security Features */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <Shield className="h-4 w-4" />
                  <span>256-bit SSL Encryption</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-blue-600">
                  <Lock className="h-4 w-4" />
                  <span>PCI DSS Compliant</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>100% Secure Payment</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGateway;

