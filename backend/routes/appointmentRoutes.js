// routes/appointmentRoutes.js
const express = require('express');
const { auth } = require('../middleware/auth');
const {
  bookAppointment,
  getUserAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  getAppointmentById,
  processPayment,
  verifyPayment,
  getAvailableSlots,
  checkSlotAvailability,
  getAppointmentsStats
} = require('../controllers/AppointmentController');

const router = express.Router();

// Protected routes (require authentication)
router.post('/book', auth, bookAppointment);
router.get('/user/:userId', auth, getUserAppointments);
router.get('/doctor/:doctorId', auth, getDoctorAppointments);
router.get('/stats', auth, getAppointmentsStats); // Get appointments statistics
router.get('/available-slots/:doctorId/:date', getAvailableSlots); // Public route for slot checking
router.get('/check-slot', checkSlotAvailability); // Public route for real-time slot checking
router.get('/:id', auth, getAppointmentById);
router.put('/:id/status', auth, updateAppointmentStatus);
router.put('/:id/cancel', auth, cancelAppointment);

// Payment routes
router.post('/payment/process', auth, processPayment);
router.post('/payment/verify', auth, verifyPayment);

// Test route
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Appointment routes are working!', 
    timestamp: new Date(),
    routes: [
      'POST /book (protected)',
      'GET /user/:userId (protected)',
      'GET /doctor/:doctorId (protected)',
      'GET /stats (protected)',
      'GET /available-slots/:doctorId/:date (public)',
      'GET /check-slot (public)',
      'GET /:id (protected)',
      'PUT /:id/status (protected)',
      'PUT /:id/cancel (protected)',
      'POST /payment/process (protected)',
      'POST /payment/verify (protected)',
      'GET /test'
    ]
  });
});


module.exports = router;