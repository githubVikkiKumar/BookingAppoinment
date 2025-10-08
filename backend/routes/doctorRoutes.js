const express = require('express');
const { auth } = require('../middleware/auth');
const {
  registerDoctor,
  getDoctorById,
  updateDoctorById,
  getAllDoctors,
  getDoctorDescription,
  updateDoctorDescription,
  updateDoctorProfile,
  changeDoctorPassword,
  updateDoctorSettings,
  getDoctorSettings,
  logoutSession,
  uploadCertificate,
  approvePendingDoctor,
  rejectPendingDoctor,
  getAllPendingDoctors,
  getAllRejectedDoctors,
  getPendingDoctorsForAdmin,
  updatePendingDoctor,
  healthCheck
} = require('../controllers/doctorController');
const doctorController = require('../controllers/doctorController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for certificate uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/certificates';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `certificate-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed for certificates'), false);
    }
  }
});

// Public routes (no authentication required)
router.post('/register-doctor', registerDoctor);
router.get('/all', getAllDoctors); // New route for fetching all doctors
router.get('/public/:id', getDoctorById); // Public route for getting doctor info (for ratings)
router.get('/pending', getAllPendingDoctors); // Get all pending doctors
router.get('/rejected', getAllRejectedDoctors); // Get all rejected doctors

// Test route to verify routes are working
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Doctor routes are working!', 
    timestamp: new Date(),
    routes: [
      'POST /register-doctor',
      'GET /all',
      'GET /public/:id',
      'GET /test',
      'GET /:id (protected)',
      'PUT /:id (protected)',
      'GET /description/:id (protected)',
      'PUT /description/:id (protected)'
    ]
  });
});

// Protected routes (require authentication)
router.get('/:id', auth, getDoctorById);
router.put('/:id', auth, updateDoctorById);

// New description routes (protected)
router.get('/description/:id', auth, getDoctorDescription);
router.put('/description/:id', auth, updateDoctorDescription);

// Notifications
router.post('/:doctorId/profile-view', auth, doctorController.trackProfileView);
router.get('/:doctorId/notifications', auth, doctorController.getNotifications);
router.put('/notifications/:id/read', auth, doctorController.markNotificationRead);

// Doctor Settings
router.get('/settings', auth, getDoctorSettings);
router.put('/profile', auth, updateDoctorProfile);
router.put('/change-password', auth, changeDoctorPassword);
router.put('/settings', auth, updateDoctorSettings);
router.delete('/sessions/:sessionId', auth, logoutSession);

// Certificate upload route with ML verification (auth optional for pending doctors)
router.post('/upload-certificate', upload.single('certificate'), uploadCertificate);

// Admin routes for pending doctor management
router.get('/admin/pending', auth, getPendingDoctorsForAdmin);
router.get('/health', healthCheck);
router.post('/approve/:pendingDoctorId', approvePendingDoctor);
router.post('/reject/:pendingDoctorId', auth, rejectPendingDoctor);

// Update pending doctor details (for doctors to complete their profile)
router.put('/update-pending/:pendingDoctorId', updatePendingDoctor);

// Test endpoint without auth
router.get('/settings/test', (req, res) => {
  res.json({
    success: true,
    message: 'Settings endpoint is working',
    settings: {
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        appointmentReminders: true,
        prescriptionUpdates: true,
        paymentNotifications: true,
        doctorUpdates: true
      },
      privacy: {
        dataSharing: false,
        analytics: true,
        marketingCommunications: false,
        profileVisibility: true,
        medicalDataSharing: false
      },
      security: {
        twoFactorAuth: false,
        loginNotifications: true,
        sessionTimeout: 30
      }
    }
  });
});

module.exports = router;