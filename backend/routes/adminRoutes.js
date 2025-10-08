const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authController = require('../controllers/authController');
const { auth, adminAuth } = require('../middleware/auth');

// Public routes
router.post('/register', adminController.registerAdmin);
router.post('/login', adminController.loginAdmin);

// Protected routes (require authentication)
router.get('/profile', adminAuth, adminController.getAdminProfile);
router.put('/profile', adminAuth, adminController.updateAdminProfile);

// Dashboard routes (admin only)
router.get('/dashboard/stats', adminAuth, adminController.getDashboardStats);

// Test payment route (admin only - for demo purposes)
router.post('/test-payment', adminAuth, adminController.createTestPayment);

// User management routes (admin only)
router.post('/users', adminAuth, authController.createUser);

module.exports = router;
