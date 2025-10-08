const express = require('express');
const router = express.Router();
const {
  createMeeting,
  getMeeting,
  getDoctorMeetings,
  updateMeetingStatus,
  deleteMeeting,
  getPublicMeeting
} = require('../controllers/meetingController');
const { verifyToken, verifyDoctor } = require('../middleware/auth');

// Public route - Patient can join meeting without authentication
router.get('/public/:meetingId', getPublicMeeting);

// Protected routes - Require authentication and doctor role
router.use(verifyToken);
router.use(verifyDoctor);

// Create a new meeting
router.post('/create', createMeeting);

// Get all meetings for the logged-in doctor
router.get('/my-meetings', getDoctorMeetings);

// Get a specific meeting by ID
router.get('/:meetingId', getMeeting);

// Update meeting status
router.put('/:meetingId/status', updateMeetingStatus);

// Delete a meeting
router.delete('/:meetingId', deleteMeeting);

module.exports = router;