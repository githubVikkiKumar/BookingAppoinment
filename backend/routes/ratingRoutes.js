const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Rating = require('../models/Rating');
const Doctor = require('../models/Doctor');
const { auth } = require('../middleware/auth');

// Test route to check if rating API is working
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Rating API is working!', 
    timestamp: new Date(),
    routes: [
      'POST /submit',
      'GET /doctor/:doctorId', 
      'GET /patient/:doctorId',
      'GET /test'
    ]
  });
});

// Test route to check authentication
router.get('/test-auth', auth, (req, res) => {
  res.json({ 
    message: 'Authentication test successful!', 
    user: req.user,
    timestamp: new Date()
  });
});

// Test route without auth to check basic functionality
router.post('/test-submit', async (req, res) => {
  try {
    console.log('Test rating submission:', req.body);
    res.json({ 
      message: 'Test rating submission received', 
      body: req.body,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Test rating error:', error);
    res.status(500).json({ error: 'Test rating failed', details: error.message });
  }
});

// Test route with mock data to check database operations
router.post('/test-db', async (req, res) => {
  try {
    const { doctorId, rating, review } = req.body;
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ error: 'Invalid Doctor ID format' });
    }

    // Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ 
      message: 'Database test successful', 
      doctor: { id: doctor._id, name: doctor.name },
      rating: rating,
      review: review
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({ error: 'Database test failed', details: error.message });
  }
});

// Submit a rating
router.post('/submit', auth, async (req, res) => {
  try {
    console.log('Rating submission request:', {
      body: req.body,
      user: req.user,
      headers: req.headers
    });

    const { doctorId, rating, review, appointmentId } = req.body;
    const patientId = req.user.id;
    
    // Get patient name from database
    const User = require('../models/User');
    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    const patientName = patient.name;
    console.log('Patient found:', { id: patient._id, name: patientName, email: patient.email });

    // Validate required fields
    if (!doctorId) {
      return res.status(400).json({ error: 'Doctor ID is required' });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (!patientName || patientName.trim() === '') {
      return res.status(400).json({ error: 'Patient name is required' });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ error: 'Invalid Doctor ID format' });
    }

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: 'Invalid Patient ID format' });
    }

    // Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Check if patient already rated this doctor
    const existingRating = await Rating.findOne({ doctorId, patientId });
    
    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      existingRating.review = review || '';
      existingRating.appointmentId = appointmentId || null;
      await existingRating.save();
      console.log('Updated existing rating:', existingRating);
    } else {
      // Create new rating
      const newRating = new Rating({
        doctorId,
        patientId,
        rating,
        review: review || '',
        patientName,
        appointmentId: appointmentId || null
      });
      await newRating.save();
      console.log('Created new rating:', newRating);
    }

    // Update doctor's average rating
    await updateDoctorRating(doctorId);

    res.json({ 
      success: true, 
      message: 'Rating submitted successfully',
      rating: existingRating || newRating
    });
  } catch (error) {
    console.error('Error submitting rating:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Check if it's a validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.message,
        field: error.path
      });
    }
    
    // Check if it's a duplicate key error
    if (error.code === 11000) {
      if (error.message.includes('appointment')) {
        return res.status(400).json({
          error: 'Duplicate appointment rating',
          details: 'A rating for this appointment already exists'
        });
      } else {
        return res.status(400).json({
          error: 'You have already rated this doctor',
          details: 'Each patient can only rate a doctor once'
        });
      }
    }
    
    res.status(500).json({
      error: 'Failed to submit rating',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get ratings for a doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const ratings = await Rating.find({ doctorId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('rating review patientName createdAt appointmentId');

    const totalRatings = await Rating.countDocuments({ doctorId });

    res.json({
      ratings,
      totalRatings,
      currentPage: page,
      totalPages: Math.ceil(totalRatings / limit)
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});

// Get patient's rating for a doctor
router.get('/patient/:doctorId', auth, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const patientId = req.user.id;

    const rating = await Rating.findOne({ doctorId, patientId });
    res.json({ rating });
  } catch (error) {
    console.error('Error fetching patient rating:', error);
    res.status(500).json({ error: 'Failed to fetch patient rating' });
  }
});

// Get all ratings by a patient
router.get('/patient', auth, async (req, res) => {
  try {
    const patientId = req.user.id;

    const ratings = await Rating.find({ patientId }).select('doctorId rating review createdAt');
    res.json({ ratings });
  } catch (error) {
    console.error('Error fetching patient ratings:', error);
    res.status(500).json({ error: 'Failed to fetch patient ratings' });
  }
});

// Helper function to update doctor's average rating
async function updateDoctorRating(doctorId) {
  try {
    console.log('Updating doctor rating for:', doctorId);
    const ratings = await Rating.find({ doctorId });
    console.log('Found ratings:', ratings.length);
    
    if (ratings.length === 0) {
      await Doctor.findByIdAndUpdate(doctorId, {
        averageRating: 0,
        totalRatings: 0
      });
      console.log('Set doctor rating to 0');
      return;
    }

    const totalRating = ratings.reduce((sum, rating) => sum + rating.rating, 0);
    const averageRating = totalRating / ratings.length;
    const roundedAverage = Math.round(averageRating * 10) / 10;

    await Doctor.findByIdAndUpdate(doctorId, {
      averageRating: roundedAverage,
      totalRatings: ratings.length
    });
    console.log('Updated doctor rating:', { averageRating: roundedAverage, totalRatings: ratings.length });
  } catch (error) {
    console.error('Error updating doctor rating:', error);
    throw error; // Re-throw to be caught by the main try-catch
  }
}

module.exports = router;