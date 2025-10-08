const express = require('express');
const { auth } = require('../middleware/auth');
const { registerUser, loginUser, loginPendingDoctor, forgotPassword, getAllUsers, updateUserProfile, updateUserSettings, changePassword, googleAuthUser, googleAuthDoctor, blockUser, unblockUser, deleteUser } = require('../controllers/authController');

const router = express.Router();

// Public auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/login-pending-doctor', loginPendingDoctor);
router.post('/google-user', googleAuthUser);
router.post('/google-doctor', googleAuthDoctor);
router.post('/forgot-password', forgotPassword);

// Protected routes
router.get('/users', auth, getAllUsers);
router.put('/profile', auth, updateUserProfile);
router.put('/settings', auth, updateUserSettings);
router.put('/change-password', auth, changePassword);

// Admin-only user management routes
router.post('/block-user/:userId', auth, blockUser);
router.post('/unblock-user/:userId', auth, unblockUser);
router.delete('/delete-user/:userId', auth, deleteUser);

// Health/test route
router.get('/test', (req, res) => {
  res.json({
    message: 'Auth routes are working!',
    timestamp: new Date(),
    routes: [
      'POST /register',
      'POST /login',
      'POST /forgot-password',
      'GET /test'
    ]
  });
});

module.exports = router;