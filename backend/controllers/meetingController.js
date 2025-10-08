const Meeting = require('../models/Meeting');
const { sendVideoMeetingInvitation } = require('../utils/emailService');

// Create a new meeting
const createMeeting = async (req, res) => {
  try {
    console.log('🔍 Meeting creation request:', {
      doctorId: req.doctorId,
      doctorName: req.doctor?.name,
      body: req.body
    });

    const { patientName, patientEmail, patientId } = req.body;
    const doctorId = req.doctorId; // From auth middleware
    const doctorData = req.doctor; // From auth middleware

    if (!patientName || !patientEmail) {
      console.log('❌ Missing required fields:', { patientName, patientEmail });
      return res.status(400).json({ 
        success: false,
        message: 'Patient name and email are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(patientEmail)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid email format' 
      });
    }

    // Generate unique meeting ID
    const meetingId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const roomUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/video-room/${meetingId}?patient=${encodeURIComponent(patientName)}`;

    console.log('🔍 Generated meeting ID:', meetingId);
    console.log('🔍 Room URL:', roomUrl);

    // Create meeting record
    const meeting = new Meeting({
      meetingId,
      doctorId,
      doctorName: doctorData.name || 'Doctor',
      patientId: patientId || null,
      patientName,
      patientEmail,
      roomUrl,
      status: 'scheduled',
      scheduledTime: new Date()
    });

    console.log('🔍 Saving meeting to database...');
    await meeting.save();
    console.log('✅ Meeting saved to database:', meetingId);
    console.log('✅ Meeting document ID:', meeting._id);

    // Send email to patient
    let emailSent = false;
    try {
      console.log('📧 Preparing email data...');
      const emailData = {
        patientName,
        patientEmail,
        doctorName: doctorData.name || 'Doctor',
        meetingId,
        roomUrl,
        scheduledTime: new Date().toLocaleString('en-IN', {
          dateStyle: 'full',
          timeStyle: 'short'
        })
      };

      console.log('📧 Email data prepared:', {
        patientEmail: emailData.patientEmail,
        meetingId: emailData.meetingId,
        roomUrl: emailData.roomUrl,
        doctorName: emailData.doctorName
      });

      console.log('📧 Sending email to patient...');
      const emailResult = await sendVideoMeetingInvitation(emailData);

      if (emailResult.success) {
        meeting.emailSent = true;
        meeting.emailSentAt = new Date();
        await meeting.save();
        emailSent = true;
        console.log('✅ Email sent successfully to patient:', patientEmail);
        console.log('✅ Email message ID:', emailResult.messageId);
        console.log('✅ Meeting ID in email:', emailResult.meetingId);
        console.log('✅ Room URL in email:', emailResult.roomUrl);
      } else {
        console.error('❌ Failed to send email:', emailResult.error);
        console.error('❌ Email error details:', emailResult);
      }
    } catch (emailError) {
      console.error('❌ Email sending error:', emailError);
      console.error('❌ Email error stack:', emailError.stack);
    }

    res.status(201).json({
      success: true,
      message: 'Meeting created successfully',
      data: {
        meetingId,
        roomUrl,
        doctorName: doctorData.name || 'Doctor',
        patientName,
        patientEmail,
        scheduledTime: meeting.scheduledTime,
        status: meeting.status,
        emailSent: emailSent,
        emailSentAt: meeting.emailSentAt,
        meetingDocumentId: meeting._id
      }
    });

  } catch (error) {
    console.error('❌ Error creating meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create meeting',
      error: error.message
    });
  }
};

// Get meeting by ID
const getMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId })
      .populate('doctorId', 'name email specialization')
      .populate('patientId', 'name email phone');

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    res.json({
      success: true,
      data: meeting
    });

  } catch (error) {
    console.error('❌ Error fetching meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meeting',
      error: error.message
    });
  }
};

// Get all meetings for a doctor
const getDoctorMeetings = async (req, res) => {
  try {
    const doctorId = req.doctorId;
    const { status, limit = 50, page = 1 } = req.query;

    const query = { doctorId };
    if (status) {
      query.status = status;
    }

    const meetings = await Meeting.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('patientId', 'name email phone');

    const total = await Meeting.countDocuments(query);

    res.json({
      success: true,
      data: {
        meetings,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });

  } catch (error) {
    console.error('❌ Error fetching doctor meetings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meetings',
      error: error.message
    });
  }
};

// Update meeting status
const updateMeetingStatus = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { status } = req.body;
    const doctorId = req.doctorId;

    const validStatuses = ['scheduled', 'started', 'ended', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const meeting = await Meeting.findOne({ meetingId, doctorId });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found or unauthorized'
      });
    }

    meeting.status = status;

    // Update timestamps based on status
    if (status === 'started' && !meeting.startTime) {
      meeting.startTime = new Date();
    } else if (status === 'ended' && !meeting.endTime) {
      meeting.endTime = new Date();
    }

    await meeting.save();

    res.json({
      success: true,
      message: 'Meeting status updated successfully',
      data: meeting
    });

  } catch (error) {
    console.error('❌ Error updating meeting status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update meeting status',
      error: error.message
    });
  }
};

// Delete meeting
const deleteMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const doctorId = req.doctorId;

    const meeting = await Meeting.findOneAndDelete({ meetingId, doctorId });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found or unauthorized'
      });
    }

    res.json({
      success: true,
      message: 'Meeting deleted successfully'
    });

  } catch (error) {
    console.error('❌ Error deleting meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete meeting',
      error: error.message
    });
  }
};

// Get meeting details for patient (public route - no authentication required)
const getPublicMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    console.log('🔍 Public meeting request for ID:', meetingId);

    const meeting = await Meeting.findOne({ meetingId })
      .populate('doctorId', 'name specialization')
      .select('-__v');

    console.log('🔍 Meeting found:', meeting ? 'Yes' : 'No');
    if (meeting) {
      console.log('🔍 Meeting details:', {
        meetingId: meeting.meetingId,
        doctorName: meeting.doctorName,
        patientName: meeting.patientName,
        status: meeting.status
      });
    }

    if (!meeting) {
      console.log('❌ Meeting not found in database');
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Return limited information for patient
    const publicMeetingInfo = {
      meetingId: meeting.meetingId,
      doctorName: meeting.doctorName,
      patientName: meeting.patientName,
      status: meeting.status,
      scheduledTime: meeting.scheduledTime,
      roomUrl: meeting.roomUrl
    };

    res.json({
      success: true,
      data: publicMeetingInfo
    });

  } catch (error) {
    console.error('❌ Error fetching public meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meeting details',
      error: error.message
    });
  }
};

module.exports = {
  createMeeting,
  getMeeting,
  getDoctorMeetings,
  updateMeetingStatus,
  deleteMeeting,
  getPublicMeeting
};