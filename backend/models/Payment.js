// models/Payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  appointmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Appointment', 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  amount: { 
    type: Number, 
    required: true 
  },
  currency: {
    type: String,
    default: 'INR'
  },
  method: { 
    type: String, 
    enum: ['card', 'upi', 'netbanking', 'wallet'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'refunded'], 
    default: 'pending' 
  },
  
  // Generic transaction identifier used by our controllers
  transactionId: {
    type: String
  },

  // Razorpay specific fields (optional if not using Razorpay)
  razorpayOrderId: { 
    type: String
  },
  razorpayPaymentId: { 
    type: String 
  },
  razorpaySignature: { 
    type: String 
  },
  refundId: {
    type: String
  },
  refundReason: {
    type: String
  },
  
  // Timestamps
  paidAt: { 
    type: Date 
  },
  verifiedAt: { 
    type: Date 
  },
  refundedAt: {
    type: Date
  },
  
  // Additional fields
  failureReason: { 
    type: String 
  },
  gatewayResponse: { 
    type: Object 
  }
}, { 
  timestamps: true 
});

// Indexes
paymentSchema.index({ appointmentId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ razorpayOrderId: 1 });
paymentSchema.index({ razorpayPaymentId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);