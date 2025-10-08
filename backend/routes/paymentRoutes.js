// routes/paymentRoutes.js
const express = require('express');
const { auth } = require('../middleware/auth');
const {
  createOrder,
  verifyPayment,
  handlePaymentFailure,
  getPaymentStatus,
  refundPayment
} = require('../controllers/paymentController');

const router = express.Router();

// Payment routes
router.post('/create-order', auth, createOrder);
router.post('/verify', auth, verifyPayment);
router.post('/failure', auth, handlePaymentFailure);
router.get('/status/:appointmentId', auth, getPaymentStatus);
router.post('/refund', auth, refundPayment);

// Test route
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Payment routes are working!',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID ? 'Configured' : 'Missing',
    timestamp: new Date()
  });
});

module.exports = router;