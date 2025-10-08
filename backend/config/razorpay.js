// config/razorpay.js
const Razorpay = require('razorpay');

let razorpay;

// Initialize Razorpay only if credentials are available
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} else {
  // Create a mock razorpay instance for development
  razorpay = {
    key_id: 'rzp_test_mock_key',
    key_secret: 'mock_secret',
    // Add mock methods if needed
  };
  console.log('⚠️  Razorpay not configured - using mock instance');
}

module.exports = razorpay;