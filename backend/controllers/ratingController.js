const Rating = require('../models/Rating');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// =======================
// Test Rating (No Auth)
// =======================
exports.testRating = async (req, res) => {
  try {
    console.log('=== TEST RATING SUBMISSION ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const { doctorId, appointmentId, rating, review, isAnonymous } = req.body;
    
    // Use a dummy patient ID for testing
    const patientId = '507f1f77bcf86cd799439011'; // Dummy ObjectId
    
    console.log('Test data:', {
      doctorId,
      appointmentId,
      rating,
      review,
      isAnonymous,
      patientId
    });
    
    // Create a test rating without saving to database
    const testRating = {
      doctor: doctorId,
      patient: patientId,
      appointmentId: appointmentId,
      rating,
      review: review || '',
      isAnonymous: isAnonymous || false
    };
    
    console.log('Test rating created:', testRating);
    
    res.json({
      success: true,
      message: 'Test rating created successfully',
      rating: testRating
    });
    
  } catch (error) {
    console.error('Test rating error:', error);
    res.status(500).json({ 
      error: 'Test rating failed' 
    });
  }
};

// =======================
// Submit Rating
// =======================
exports.submitRating = async (req, res) => {
  try {
    console.log('=== RATING SUBMISSION START ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Request user:', JSON.stringify(req.user, null, 2));
    console.log('Request headers:', JSON.stringify(req.headers, null, 2));

    const { doctorId, appointmentId, rating, review, isAnonymous } = req.body;
    
    // Check if req.user exists and has id
    let patientId;
    
    if (!req.user || !req.user.id) {
      console.error('req.user or req.user.id is missing:', req.user);
      console.log('Trying to get user from token manually...');
      
      // Try to get user ID from token manually
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          console.log('Manual JWT decode:', decoded);
          req.user = decoded;
          patientId = decoded.id;
        } catch (error) {
          console.error('JWT decode error:', error);
          return res.status(401).json({ 
            error: 'Invalid token' 
          });
        }
      } else {
        return res.status(401).json({ 
          error: 'No token provided' 
        });
      }
    } else {
      patientId = req.user.id;
    }
    
    console.log('Final patientId:', patientId);

    console.log('Extracted data:', {
      doctorId,
      appointmentId,
      rating,
      review,
      isAnonymous,
      patientId,
      userRole: req.user.role
    });

    // Validate required fields
    if (!doctorId || !appointmentId || !rating) {
      return res.status(400).json({ 
        error: 'Doctor ID, appointment ID, and rating are required' 
      });
    }

    // Validate rating range
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ 
        error: 'Rating must be between 1 and 5' 
      });
    }

    // Check if appointment exists and belongs to patient
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      userId: patientId,
      doctorId: doctorId
    });

    if (!appointment) {
      return res.status(404).json({ 
        error: 'Appointment not found or does not belong to you' 
      });
    }

    // Check if rating already exists for this appointment
    const existingRating = await Rating.findOne({ appointmentId: appointmentId });
    if (existingRating) {
      return res.status(400).json({ 
        error: 'Rating already submitted for this appointment' 
      });
    }

    // Create new rating
    const newRating = new Rating({
      doctor: doctorId,
      patient: patientId,
      appointmentId: appointmentId,
      rating,
      review: review || '',
      isAnonymous: isAnonymous || false
    });

    console.log('Creating rating:', {
      doctorId,
      patientId,
      appointmentId,
      rating,
      review: review || '',
      isAnonymous: isAnonymous || false
    });

    await newRating.save();

    // Update doctor's average rating
    await updateDoctorAverageRating(doctorId);

    // Populate rating with patient info (if not anonymous)
    const populatedRating = await Rating.findById(newRating._id)
      .populate('patient', 'name profileImage')
      .populate('doctor', 'name specialization profile_image');

    console.log('Rating submitted:', {
      ratingId: newRating._id,
      doctorId,
      patientId,
      rating
    });

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      rating: populatedRating
    });

  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ 
      error: 'Server error while submitting rating' 
    });
  }
};

// =======================
// Get Doctor Ratings
// =======================
exports.getDoctorRatings = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Validate doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Get ratings with pagination
    const ratings = await Rating.find({ doctor: doctorId })
      .populate('patient', 'name profileImage')
      .populate('appointmentId', 'appointmentDate appointmentTime')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const totalRatings = await Rating.countDocuments({ doctor: doctorId });

    // Calculate average rating
    const averageRating = await Rating.aggregate([
      { $match: { doctor: doctorId } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    const avgRating = averageRating.length > 0 ? averageRating[0].average : 0;

    res.json({
      success: true,
      ratings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings
      },
      averageRating: Math.round(avgRating * 10) / 10
    });

  } catch (error) {
    console.error('Get doctor ratings error:', error);
    res.status(500).json({ 
      error: 'Server error while fetching ratings' 
    });
  }
};

// =======================
// Get Patient Ratings
// =======================
exports.getPatientRatings = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const ratings = await Rating.find({ patient: patientId })
      .populate('doctor', 'name specialization profile_image')
      .populate('appointmentId', 'appointmentDate appointmentTime')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const totalRatings = await Rating.countDocuments({ patient: patientId });

    res.json({
      success: true,
      ratings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings
      }
    });

  } catch (error) {
    console.error('Get patient ratings error:', error);
    res.status(500).json({ 
      error: 'Server error while fetching ratings' 
    });
  }
};

// =======================
// Update Rating
// =======================
exports.updateRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const { rating, review, isAnonymous } = req.body;
    const patientId = req.user.id;

    // Find rating and verify ownership
    const existingRating = await Rating.findOne({
      _id: ratingId,
      patient: patientId
    });

    if (!existingRating) {
      return res.status(404).json({ 
        error: 'Rating not found or you are not authorized to update it' 
      });
    }

    // Update rating
    const updatedRating = await Rating.findByIdAndUpdate(
      ratingId,
      {
        rating: rating || existingRating.rating,
        review: review !== undefined ? review : existingRating.review,
        isAnonymous: isAnonymous !== undefined ? isAnonymous : existingRating.isAnonymous,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('doctor', 'name specialization profile_image')
     .populate('patient', 'name profileImage');

    // Update doctor's average rating
    await updateDoctorAverageRating(existingRating.doctor);

    console.log('Rating updated:', {
      ratingId,
      patientId,
      newRating: rating
    });

    res.json({
      success: true,
      message: 'Rating updated successfully',
      rating: updatedRating
    });

  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ 
      error: 'Server error while updating rating' 
    });
  }
};

// =======================
// Delete Rating
// =======================
exports.deleteRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const patientId = req.user.id;

    // Find rating and verify ownership
    const existingRating = await Rating.findOne({
      _id: ratingId,
      patient: patientId
    });

    if (!existingRating) {
      return res.status(404).json({ 
        error: 'Rating not found or you are not authorized to delete it' 
      });
    }

    const doctorId = existingRating.doctor;

    // Delete rating
    await Rating.findByIdAndDelete(ratingId);

    // Update doctor's average rating
    await updateDoctorAverageRating(doctorId);

    console.log('Rating deleted:', {
      ratingId,
      patientId,
      doctorId
    });

    res.json({
      success: true,
      message: 'Rating deleted successfully'
    });

  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ 
      error: 'Server error while deleting rating' 
    });
  }
};

// =======================
// Get Overall Average Rating
// =======================
exports.getAverageRating = async (req, res) => {
  try {
    // Calculate overall average rating across all doctors
    const averageRating = await Rating.aggregate([
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    const avgRating = averageRating.length > 0 ? averageRating[0].average : 4.8;
    const totalRatings = averageRating.length > 0 ? averageRating[0].count : 0;

    res.json({
      success: true,
      averageRating: Math.round(avgRating * 10) / 10,
      totalRatings: totalRatings
    });

  } catch (error) {
    console.error('Get average rating error:', error);
    res.status(500).json({ 
      error: 'Server error while fetching average rating' 
    });
  }
};

// =======================
// Helper Function: Update Doctor Average Rating
// =======================
async function updateDoctorAverageRating(doctorId) {
  try {
    const averageRating = await Rating.aggregate([
      { $match: { doctor: doctorId } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    const avgRating = averageRating.length > 0 ? averageRating[0].average : 0;
    const totalRatings = averageRating.length > 0 ? averageRating[0].count : 0;

    await Doctor.findByIdAndUpdate(doctorId, {
      averageRating: Math.round(avgRating * 10) / 10,
      totalRatings: totalRatings
    });

    console.log('Doctor average rating updated:', {
      doctorId,
      averageRating: Math.round(avgRating * 10) / 10,
      totalRatings
    });

  } catch (error) {
    console.error('Error updating doctor average rating:', error);
  }
}