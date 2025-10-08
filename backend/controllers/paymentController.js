// controllers/paymentController.js
const Razorpay = require('../config/razorpay');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const crypto = require('crypto');

// =====================
// Create Razorpay Order
// =====================
exports.createOrder = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ error: 'Appointment ID is required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Verify user owns this appointment
    if (appointment.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(appointment.consultationFee * 100), // Amount in paise
      currency: 'INR',
      receipt: `apt_${appointmentId}_${Date.now()}`,
      notes: {
        appointmentId: appointmentId,
        doctorName: appointment.doctorName,
        patientName: appointment.patientName,
        userId: req.user.id
      }
    };

    const order = await Razorpay.orders.create(options);

    // Create payment record
    const payment = new Payment({
      appointmentId: appointmentId,
      userId: req.user.id,
      amount: appointment.consultationFee,
      method: appointment.paymentMethod,
      status: 'pending',
      razorpayOrderId: order.id,
      currency: 'INR'
    });

    await payment.save();

    console.log('Razorpay order created:', {
      orderId: order.id,
      amount: order.amount,
      appointmentId: appointmentId
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      },
      key: process.env.RAZORPAY_KEY_ID,
      appointment: {
        id: appointment._id,
        doctorName: appointment.doctorName,
        patientName: appointment.patientName,
        consultationFee: appointment.consultationFee
      }
    });

  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ 
      error: 'Failed to create payment order',
      message: error.message 
    });
  }
};

// =====================
// Verify Payment
// =====================
exports.verifyPayment = async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      appointmentId 
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointmentId) {
      return res.status(400).json({ 
        error: 'Missing required payment verification data' 
      });
    }

    // Find payment record
    const payment = await Payment.findOne({ 
      appointmentId: appointmentId,
      razorpayOrderId: razorpay_order_id 
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Verify signature
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment is verified
      
      // Update payment record
      payment.status = 'completed';
      payment.razorpayPaymentId = razorpay_payment_id;
      payment.razorpaySignature = razorpay_signature;
      payment.paidAt = new Date();
      payment.verifiedAt = new Date();
      await payment.save();

      // Update appointment
      const appointment = await Appointment.findByIdAndUpdate(
        appointmentId,
        {
          paymentStatus: 'paid',
          appointmentStatus: 'confirmed'
        },
        { new: true }
      ).populate('doctorId', 'name specialization clinic_name')
       .populate('userId', 'name email phone');

      if (!appointment) {
        console.error('Failed to update appointment after payment verification:', appointmentId);
        return res.status(500).json({ 
          success: false,
          error: 'Failed to update appointment status' 
        });
      }

      console.log('Payment verified successfully:', {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        appointmentId: appointmentId
      });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        appointment: appointment,
        paymentDetails: {
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
          amount: payment.amount,
          paidAt: payment.paidAt
        }
      });

    } else {
      // Invalid signature
      payment.status = 'failed';
      payment.failureReason = 'Invalid signature verification';
      await payment.save();

      console.log('Payment verification failed - Invalid signature:', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id
      });

      res.status(400).json({
        success: false,
        error: 'Payment verification failed'
      });
    }

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ 
      error: 'Server error during payment verification',
      message: error.message 
    });
  }
};

// =====================
// Handle Payment Failure
// =====================
exports.handlePaymentFailure = async (req, res) => {
  try {
    const { razorpay_order_id, appointmentId, error } = req.body;

    const payment = await Payment.findOne({ 
      appointmentId: appointmentId,
      razorpayOrderId: razorpay_order_id 
    });

    if (payment) {
      payment.status = 'failed';
      payment.failureReason = error?.description || 'Payment failed';
      await payment.save();
    }

    console.log('Payment failed:', {
      orderId: razorpay_order_id,
      appointmentId: appointmentId,
      error: error?.description
    });

    res.json({
      success: false,
      message: 'Payment failure recorded'
    });

  } catch (error) {
    console.error('Error handling payment failure:', error);
    res.status(500).json({ error: 'Server error handling payment failure' });
  }
};

// =====================
// Get Payment Status
// =====================
exports.getPaymentStatus = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const payment = await Payment.findOne({ appointmentId })
      .populate({
        path: 'appointmentId',
        populate: {
          path: 'doctorId userId',
          select: 'name email specialization clinic_name'
        }
      });

    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Verify user access
    if (payment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      success: true,
      payment: {
        id: payment._id,
        amount: payment.amount,
        status: payment.status,
        method: payment.method,
        razorpayOrderId: payment.razorpayOrderId,
        razorpayPaymentId: payment.razorpayPaymentId,
        paidAt: payment.paidAt,
        createdAt: payment.createdAt,
        appointment: payment.appointmentId
      }
    });

  } catch (error) {
    console.error('Error fetching payment status:', error);
    res.status(500).json({ error: 'Server error fetching payment status' });
  }
};

// =====================
// Refund Payment
// =====================
exports.refundPayment = async (req, res) => {
  try {
    const { appointmentId, reason } = req.body;

    const payment = await Payment.findOne({ 
      appointmentId: appointmentId,
      status: 'completed' 
    });

    if (!payment) {
      return res.status(404).json({ error: 'Completed payment not found' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Check if user or doctor is requesting refund
    if (appointment.userId.toString() !== req.user.id && 
        appointment.doctorId.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create refund
    const refundAmount = Math.round(payment.amount * 100); // Amount in paise
    
    const refund = await Razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: refundAmount,
      notes: {
        reason: reason || 'Appointment cancelled',
        appointmentId: appointmentId
      }
    });

    // Update payment record
    payment.status = 'refunded';
    payment.refundId = refund.id;
    payment.refundedAt = new Date();
    payment.refundReason = reason;
    await payment.save();

    // Update appointment
    appointment.paymentStatus = 'refunded';
    appointment.appointmentStatus = 'cancelled';
    await appointment.save();

    console.log('Refund processed:', {
      refundId: refund.id,
      paymentId: payment.razorpayPaymentId,
      amount: refundAmount,
      appointmentId: appointmentId
    });

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status
      }
    });

  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({ 
      error: 'Failed to process refund',
      message: error.message 
    });
  }
};