// controllers/appointmentController.js
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Payment = require('../models/Payment'); // We'll create this
const Notification = require('../models/Notification');
const { sendAppointmentConfirmation, sendQuickConfirmation } = require('../utils/emailService');
const crypto = require('crypto');

// =====================
// Book New Appointment
// =====================
exports.bookAppointment = async (req, res) => {
  try {
    console.log('🔍 Appointment booking request received');
    console.log('🔍 Request body:', req.body);
    console.log('🔍 User ID:', req.user?.id);
    
    const {
      patientName,
      patientEmail,
      patientPhone,
      age,
      gender,
      doctorId,
      doctorName,
      appointmentDate,
      appointmentTime,
      appointmentType,
      symptoms,
      medicalHistory,
      emergencyContact,
      consultationFee,
      paymentMethod,
      paymentStatus
    } = req.body;

    console.log('🔍 Extracted data:');
    console.log('🔍 Patient Name:', patientName);
    console.log('🔍 Patient Email:', patientEmail);
    console.log('🔍 Patient Phone:', patientPhone);
    console.log('🔍 Doctor ID:', doctorId);
    console.log('🔍 Doctor Name (from frontend):', doctorName);

    // Validate required fields
    if (!patientName || !patientEmail || !patientPhone || !age || !gender ||
        !doctorId || !appointmentDate || !appointmentTime || !appointmentType ||
        !symptoms || !emergencyContact || !consultationFee || !paymentMethod) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ 
        error: 'All required fields must be provided',
        missing: Object.keys(req.body).filter(key => !req.body[key])
      });
    }

    // Validate patient data format
    if (typeof patientName !== 'string' || patientName.trim().length === 0) {
      console.error('❌ Invalid patient name');
      return res.status(400).json({ error: 'Patient name must be a valid string' });
    }
    
    if (typeof patientEmail !== 'string' || !patientEmail.includes('@')) {
      console.error('❌ Invalid patient email');
      return res.status(400).json({ error: 'Patient email must be a valid email address' });
    }
    
    if (typeof patientPhone !== 'string' || patientPhone.trim().length < 10) {
      console.error('❌ Invalid patient phone');
      return res.status(400).json({ error: 'Patient phone must be a valid phone number' });
    }
    
    if (isNaN(parseInt(age)) || parseInt(age) < 1 || parseInt(age) > 120) {
      console.error('❌ Invalid patient age');
      return res.status(400).json({ error: 'Age must be a valid number between 1 and 120' });
    }
    
    console.log('✅ All validations passed');

    // Verify doctor exists and get actual doctor details
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      console.error('❌ Doctor not found with ID:', doctorId);
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Use actual doctor name from database instead of frontend provided name
    const actualDoctorName = doctor.name;
    
    console.log('🔍 Doctor found in database:');
    console.log('🔍 Doctor ID:', doctor._id);
    console.log('🔍 Doctor Name (from database):', actualDoctorName);
    console.log('🔍 Doctor Name (from frontend):', doctorName);
    console.log('🔍 Names match:', actualDoctorName === doctorName);
    
    // Additional validation to ensure we have correct doctor data
    if (!actualDoctorName || actualDoctorName.trim().length === 0) {
      console.error('❌ Doctor name is empty in database');
      return res.status(400).json({ error: 'Doctor name is missing in database' });
    }
    
    if (actualDoctorName !== doctorName) {
      console.warn('⚠️ Doctor name mismatch - using database name');
      console.warn('⚠️ Frontend name:', doctorName);
      console.warn('⚠️ Database name:', actualDoctorName);
    }
    
    // Additional doctor data validation
    console.log('🔍 Full doctor data from database:', {
      _id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      clinic_name: doctor.clinic_name,
      clinic_address: doctor.clinic_address,
      fees: doctor.fees,
      profile_image: doctor.profile_image,
      availability: doctor.availability
    });

    // Verify user exists
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check for existing appointment at same date/time with same doctor
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      appointmentStatus: { $in: ['scheduled', 'confirmed', 'in-progress'] }
    });

    if (existingAppointment) {
      console.log('Time slot conflict detected:', {
        doctorId,
        appointmentDate,
        appointmentTime,
        existingPatient: existingAppointment.patientName,
        existingStatus: existingAppointment.appointmentStatus
      });
      
      return res.status(409).json({ 
        error: 'यह समय स्लॉट पहले से बुक है। कृपया कोई अन्य समय चुनें।',
        message: 'This time slot is already booked. Please choose a different time.',
        availableSlots: await getAvailableSlots(doctorId, appointmentDate),
        conflictDetails: {
          existingPatient: existingAppointment.patientName,
          existingTime: existingAppointment.appointmentTime,
          existingStatus: existingAppointment.appointmentStatus
        }
      });
    }

    // Create new appointment
    const newAppointment = new Appointment({
      userId: req.user.id,
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim().toLowerCase(),
      patientPhone: patientPhone.trim(),
      age: parseInt(age),
      gender,
      doctorId,
      doctorName: actualDoctorName, // Use actual doctor name from database
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      appointmentType,
      symptoms: symptoms.trim(),
      medicalHistory: (medicalHistory || '').trim(),
      emergencyContact: emergencyContact.trim(),
      consultationFee: parseFloat(consultationFee),
      paymentMethod,
      appointmentStatus: (paymentStatus === 'paid') ? 'confirmed' : 'scheduled',
      paymentStatus: paymentStatus || (paymentMethod === 'cash' ? 'pending' : 'paid')
    });

    const savedAppointment = await newAppointment.save();

    console.log('Appointment data stored successfully:', {
      appointmentId: savedAppointment._id,
      patientName: savedAppointment.patientName,
      patientEmail: savedAppointment.patientEmail,
      patientPhone: savedAppointment.patientPhone,
      age: savedAppointment.age,
      gender: savedAppointment.gender,
      doctorId: savedAppointment.doctorId,
      doctorName: savedAppointment.doctorName,
      appointmentDate: savedAppointment.appointmentDate,
      appointmentTime: savedAppointment.appointmentTime,
      appointmentType: savedAppointment.appointmentType,
      symptoms: savedAppointment.symptoms,
      medicalHistory: savedAppointment.medicalHistory,
      emergencyContact: savedAppointment.emergencyContact,
      consultationFee: savedAppointment.consultationFee,
      paymentMethod: savedAppointment.paymentMethod,
      paymentStatus: savedAppointment.paymentStatus,
      appointmentStatus: savedAppointment.appointmentStatus
    });
    
    // Verify the stored data matches what we intended to store
    console.log('🔍 Verification of stored data:');
    console.log('🔍 Expected Doctor Name:', actualDoctorName);
    console.log('🔍 Stored Doctor Name:', savedAppointment.doctorName);
    console.log('🔍 Doctor Name Match:', actualDoctorName === savedAppointment.doctorName);
    console.log('🔍 Expected Patient Name:', patientName.trim());
    console.log('🔍 Stored Patient Name:', savedAppointment.patientName);
    console.log('🔍 Patient Name Match:', patientName.trim() === savedAppointment.patientName);

    // If payment method is not cash, create payment record
    let paymentData = null;
    if (paymentMethod !== 'cash') {
      paymentData = await createPaymentRecord(savedAppointment._id, req.user.id, consultationFee, paymentMethod);
    }

    // Populate the saved appointment with doctor and user details
    const populatedAppointment = await Appointment.findById(savedAppointment._id)
      .populate('doctorId', 'name specialization clinic_name clinic_address profile_image phone email qualification experience description')
      .populate('userId', 'name email phone');

    console.log('New appointment booked:', {
      appointmentId: savedAppointment._id,
      patient: patientName,
      doctor: actualDoctorName,
      date: appointmentDate,
      time: appointmentTime,
      userId: req.user.id
    });

    // Send quick confirmation email (fast 2-second delivery)
    const emailData = {
      patientName,
      patientEmail,
      doctorName: actualDoctorName,
      appointmentDate,
      appointmentTime,
      appointmentType,
      symptoms,
      consultationFee,
      appointmentId: savedAppointment._id.toString().slice(-6).toUpperCase()
    };

    // Send quick email immediately (non-blocking)
    sendQuickConfirmation(emailData).then(result => {
      if (result.success) {
        console.log('⚡ Quick confirmation email sent successfully');
      } else {
        console.log('⚠️ Quick confirmation email failed:', result.message);
      }
    }).catch(error => {
      console.error('❌ Quick email error:', error);
    });

    // Send detailed confirmation email (non-blocking)
    setTimeout(() => {
      sendAppointmentConfirmation(emailData).then(result => {
        if (result.success) {
          console.log('📧 Detailed confirmation email sent successfully');
        } else {
          console.log('⚠️ Detailed confirmation email failed:', result.message);
        }
      }).catch(error => {
        console.error('❌ Detailed email error:', error);
      });
    }, 1000); // Send detailed email after 1 second

    // Create notification for doctor about new appointment
    try {
      const notification = await Notification.create({
        doctorId: doctorId,
        type: 'appointment',
        message: `${patientName} booked an appointment on ${appointmentDate} at ${appointmentTime}`,
        read: false
      });
      
      console.log('✅ Notification created successfully:', {
        notificationId: notification._id,
        doctorId: doctorId,
        message: notification.message,
        createdAt: notification.createdAt
      });
    } catch (e) {
      console.error('❌ Failed to create notification for doctor:', e.message);
    }

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: populatedAppointment,
      payment: paymentData,
      nextStep: paymentMethod === 'cash' ? 'complete' : 'payment',
      emailSent: true,
      emailMessage: 'Confirmation email sent to your registered email address'
    });

  } catch (error) {
    console.error('Error booking appointment:', error);

    // Handle unique index violation for slot collisions
    if (error && (error.code === 11000 || error.code === 11001)) {
      console.log('Database unique constraint violation - slot already booked:', {
        doctorId: req.body.doctorId,
        appointmentDate: req.body.appointmentDate,
        appointmentTime: req.body.appointmentTime
      });
      
      return res.status(409).json({
        error: 'यह समय स्लॉट पहले से बुक है। कृपया कोई अन्य समय चुनें।',
        message: 'This time slot is already booked. Please choose a different time.',
        availableSlots: await getAvailableSlots(req.body.doctorId, req.body.appointmentDate),
        conflictType: 'database_constraint'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      error: 'Server error while booking appointment',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =====================
// Process Payment
// =====================
exports.processPayment = async (req, res) => {
  try {
    const { appointmentId, paymentDetails } = req.body;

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

    // Process payment based on method
    let paymentResult;
    switch (appointment.paymentMethod) {
      case 'card':
        paymentResult = await processCardPayment(appointment, paymentDetails);
        break;
      case 'upi':
        paymentResult = await processUPIPayment(appointment, paymentDetails);
        break;
      case 'netbanking':
        paymentResult = await processNetBankingPayment(appointment, paymentDetails);
        break;
      case 'wallet':
        paymentResult = await processWalletPayment(appointment, paymentDetails);
        break;
      default:
        return res.status(400).json({ error: 'Invalid payment method' });
    }

    if (paymentResult.success) {
      // Update appointment payment status
      appointment.paymentStatus = 'paid';
      appointment.appointmentStatus = 'confirmed';
      const savedAppointment = await appointment.save();

      // Update payment record
      const updatedPayment = await Payment.findOneAndUpdate(
        { appointmentId: appointmentId },
        { 
          status: 'completed',
          transactionId: paymentResult.transactionId,
          paidAt: new Date()
        },
        { new: true }
      );

      console.log('Payment processed successfully:', {
        appointmentId: appointmentId,
        transactionId: paymentResult.transactionId,
        appointmentStatus: savedAppointment.appointmentStatus,
        paymentStatus: savedAppointment.paymentStatus,
        paymentRecordStatus: updatedPayment?.status
      });

      res.json({
        success: true,
        message: 'Payment processed successfully',
        transactionId: paymentResult.transactionId,
        appointment: savedAppointment,
        payment: updatedPayment
      });
    } else {
      // Update payment status to failed
      await Payment.findOneAndUpdate(
        { appointmentId: appointmentId },
        { 
          status: 'failed',
          failureReason: paymentResult.error
        }
      );

      res.status(400).json({
        success: false,
        error: 'Payment failed',
        reason: paymentResult.error
      });
    }

  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ error: 'Server error while processing payment' });
  }
};

// =====================
// Verify Payment
// =====================
exports.verifyPayment = async (req, res) => {
  try {
    const { transactionId, appointmentId } = req.body;

    if (!transactionId || !appointmentId) {
      return res.status(400).json({ error: 'Transaction ID and Appointment ID are required' });
    }

    const payment = await Payment.findOne({ 
      appointmentId: appointmentId,
      transactionId: transactionId 
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Verify with payment gateway (mock implementation)
    const verificationResult = await verifyWithPaymentGateway(transactionId, payment.amount);

    if (verificationResult.verified) {
      // Update appointment and payment status
      const updatedAppointment = await Appointment.findByIdAndUpdate(appointmentId, {
        paymentStatus: 'paid',
        appointmentStatus: 'confirmed'
      }, { new: true });

      const updatedPayment = await Payment.findByIdAndUpdate(payment._id, {
        status: 'completed',
        verifiedAt: new Date()
      }, { new: true });

      console.log('Payment verification successful:', {
        appointmentId: appointmentId,
        paymentId: payment._id,
        transactionId: transactionId,
        appointmentStatus: updatedAppointment?.appointmentStatus,
        paymentStatus: updatedAppointment?.paymentStatus
      });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        verified: true,
        appointment: updatedAppointment,
        payment: updatedPayment
      });
    } else {
      res.json({
        success: false,
        message: 'Payment verification failed',
        verified: false
      });
    }

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Server error while verifying payment' });
  }
};

// Helper function to get available time slots
const getAvailableSlots = async (doctorId, date) => {
  const allSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30', '18:00'
  ];
  
  const bookedAppointments = await Appointment.find({
    doctorId,
    appointmentDate: new Date(date),
    appointmentStatus: { $in: ['scheduled', 'confirmed'] }
  }).select('appointmentTime');
  
  const bookedSlots = bookedAppointments.map(apt => apt.appointmentTime);
  return allSlots.filter(slot => !bookedSlots.includes(slot));
};

// Helper function to create payment record
const createPaymentRecord = async (appointmentId, userId, amount, method) => {
  const payment = new Payment({
    appointmentId,
    userId,
    amount: parseFloat(amount),
    method,
    status: 'pending',
    createdAt: new Date()
  });

  await payment.save();
  return payment;
};

// Mock payment processing functions
const processCardPayment = async (appointment, paymentDetails) => {
  // Mock card payment processing
  // In real implementation, integrate with payment gateway like Stripe, Razorpay, etc.
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock success/failure (90% success rate)
  const success = Math.random() > 0.1;
  
  if (success) {
    return {
      success: true,
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: 'Card payment processed successfully'
    };
  } else {
    return {
      success: false,
      error: 'Card payment failed. Please try again.'
    };
  }
};

const processUPIPayment = async (appointment, paymentDetails) => {
  // Mock UPI payment processing
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const success = Math.random() > 0.05; // 95% success rate for UPI
  
  if (success) {
    return {
      success: true,
      transactionId: `UPI_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: 'UPI payment processed successfully'
    };
  } else {
    return {
      success: false,
      error: 'UPI payment failed. Please check your UPI ID and try again.'
    };
  }
};

const processNetBankingPayment = async (appointment, paymentDetails) => {
  // Mock net banking payment processing
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const success = Math.random() > 0.1;
  
  if (success) {
    return {
      success: true,
      transactionId: `NB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: 'Net banking payment processed successfully'
    };
  } else {
    return {
      success: false,
      error: 'Net banking payment failed. Please try again.'
    };
  }
};

const processWalletPayment = async (appointment, paymentDetails) => {
  // Mock wallet payment processing
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const success = Math.random() > 0.08; // 92% success rate
  
  if (success) {
    return {
      success: true,
      transactionId: `WALLET_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: 'Wallet payment processed successfully'
    };
  } else {
    return {
      success: false,
      error: 'Insufficient wallet balance or wallet payment failed.'
    };
  }
};

const verifyWithPaymentGateway = async (transactionId, amount) => {
  // Mock payment gateway verification
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock verification (95% success rate)
  return {
    verified: Math.random() > 0.05,
    amount: amount,
    transactionId: transactionId
  };
};

// Get available time slots for a doctor on a specific date
exports.getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    
    console.log('Fetching available slots for doctor:', doctorId, 'on date:', date);
    
    if (!doctorId || !date) {
      return res.status(400).json({ error: 'Doctor ID and date are required' });
    }

    // Verify doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Get all possible time slots
    const allSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30', '17:00', '17:30', '18:00'
    ];
    
    // Get booked appointments for this doctor on this date
    const bookedAppointments = await Appointment.find({
      doctorId: doctorId,
      appointmentDate: new Date(date),
      appointmentStatus: { $in: ['scheduled', 'confirmed', 'in-progress'] }
    }).select('appointmentTime patientName appointmentStatus');
    
    console.log('Found booked appointments:', bookedAppointments.length);
    
    // Get booked time slots
    const bookedSlots = bookedAppointments.map(apt => apt.appointmentTime);
    console.log('Booked slots:', bookedSlots);
    
    // Filter out booked slots
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
    
    console.log('Available slots:', availableSlots.length);
    
    res.json({
      success: true,
      doctorId,
      date,
      availableSlots,
      totalSlots: allSlots.length,
      bookedSlots: bookedSlots.length,
      availableCount: availableSlots.length,
      bookedAppointments: bookedAppointments.map(apt => ({
        time: apt.appointmentTime,
        patient: apt.patientName,
        status: apt.appointmentStatus
      }))
    });

  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ error: 'Server error while fetching available slots' });
  }
};

// Real-time slot availability check
exports.checkSlotAvailability = async (req, res) => {
  try {
    const { doctorId, date, time } = req.query;
    
    if (!doctorId || !date || !time) {
      return res.status(400).json({ error: 'Doctor ID, date, and time are required' });
    }

    // Check if slot is available
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(date),
      appointmentTime: time,
      appointmentStatus: { $in: ['scheduled', 'confirmed', 'in-progress'] }
    });

    const isAvailable = !existingAppointment;
    
    res.json({
      success: true,
      doctorId,
      date,
      time,
      isAvailable,
      conflictDetails: existingAppointment ? {
        patient: existingAppointment.patientName,
        status: existingAppointment.appointmentStatus
      } : null
    });

  } catch (error) {
    console.error('Error checking slot availability:', error);
    res.status(500).json({ error: 'Server error while checking slot availability' });
  }
};

// Other existing functions (getUserAppointments, getAppointmentById, etc.)
exports.getUserAppointments = async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('Fetching appointments for user ID:', userId);
    console.log('Request user ID:', req.user.id);
    
    if (req.user.id !== userId && req.user.role !== 'admin') {
      console.log('Access denied - user ID mismatch');
      return res.status(403).json({ error: 'Access denied' });
    }

    const appointments = await Appointment.find({ userId })
      .populate('doctorId', 'name specialization clinic_name profile_image phone email qualification experience clinic_address description')
      .sort({ appointmentDate: -1, appointmentTime: -1 });

    console.log('Found appointments:', appointments.length);

    res.json({
      success: true,
      appointments,
      total: appointments.length
    });

  } catch (error) {
    console.error('Error fetching user appointments:', error);
    res.status(500).json({ error: 'Server error while fetching appointments' });
  }
};

exports.getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    if (req.user.id !== doctorId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { date, status } = req.query;
    
    let query = { doctorId };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.appointmentDate = { $gte: startDate, $lt: endDate };
    }
    
    if (status) {
      query.appointmentStatus = status;
    }

    const appointments = await Appointment.find(query)
      .populate('userId', 'name email phone')
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.json({
      success: true,
      appointments,
      total: appointments.length
    });

  } catch (error) {
    console.error('Error fetching doctor appointments:', error);
    res.status(500).json({ error: 'Server error while fetching appointments' });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate('userId', 'name email phone')
      .populate('doctorId', 'name specialization clinic_name clinic_address profile_image phone email qualification experience description');

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.userId._id.toString() !== req.user.id && 
        appointment.doctorId._id.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      success: true,
      appointment
    });

  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ error: 'Server error while fetching appointment' });
  }
};

// =====================
// Get Appointments Statistics
// =====================
exports.getAppointmentsStats = async (req, res) => {
  try {
    console.log('📊 Fetching appointments statistics...');
    
    // Get total appointments count
    const totalAppointments = await Appointment.countDocuments();
    
    // Get appointments by status
    const appointmentsByStatus = await Appointment.aggregate([
      {
        $group: {
          _id: '$appointmentStatus',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get appointments by payment status
    const appointmentsByPaymentStatus = await Appointment.aggregate([
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get appointments by type
    const appointmentsByType = await Appointment.aggregate([
      {
        $group: {
          _id: '$appointmentType',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get recent appointments (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentAppointments = await Appointment.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    // Get total revenue
    const totalRevenue = await Appointment.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$consultationFee' }
        }
      }
    ]);
    
    console.log(`✅ Found ${totalAppointments} total appointments`);
    
    res.json({
      success: true,
      stats: {
        totalAppointments,
        recentAppointments,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        byStatus: appointmentsByStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byPaymentStatus: appointmentsByPaymentStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byType: appointmentsByType.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });

  } catch (error) {
    console.error('❌ Error fetching appointments statistics:', error);
    res.status(500).json({ 
      success: false,
      error: 'Server error while fetching appointments statistics' 
    });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, prescription, followUpDate } = req.body;

    const validStatuses = ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid appointment status' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.doctorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the doctor can update appointment status' });
    }

    const updateData = {
      appointmentStatus: status,
      updatedAt: new Date()
    };

    if (notes) updateData.notes = notes;
    if (prescription) updateData.prescription = prescription;
    if (followUpDate) updateData.followUpDate = new Date(followUpDate);

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('userId', 'name email phone')
     .populate('doctorId', 'name specialization');

    console.log('Appointment status updated:', {
      appointmentId: id,
      newStatus: status,
      updatedBy: req.user.id
    });

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      appointment: updatedAppointment
    });

  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ error: 'Server error while updating appointment' });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.userId.toString() !== req.user.id && 
        appointment.doctorId.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (appointment.appointmentStatus === 'completed') {
      return res.status(400).json({ error: 'Cannot cancel completed appointment' });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      {
        appointmentStatus: 'cancelled',
        notes: reason ? `Cancelled: ${reason}` : 'Appointment cancelled',
        updatedAt: new Date()
      },
      { new: true }
    ).populate('userId', 'name email phone')
     .populate('doctorId', 'name specialization');

    console.log('Appointment cancelled:', {
      appointmentId: id,
      cancelledBy: req.user.id,
      reason: reason || 'No reason provided'
    });

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment: updatedAppointment
    });

  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ error: 'Server error while cancelling appointment' });
  }
};

// Functions are already exported using exports.functionName syntax above