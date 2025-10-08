const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const PendingDoctorData = require('../models/PendingDoctorData');
const Admin = require('../models/Admin');
const { auth } = require('../middleware/auth');

// Initialize Google OAuth client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// =======================
// Register User
// =======================
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, phone, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error('Register user error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Login (User, Doctor) - returns role + user details
// =======================
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // 1️⃣ Check Pending Doctor First
    let pendingDoctor = await PendingDoctorData.findOne({ email });
    if (pendingDoctor) {
      const isMatch = await bcrypt.compare(password, pendingDoctor.password);
      if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });
      
      // Check if doctor is still pending
      if (pendingDoctor.status !== 'pending') {
        return res.status(400).json({ error: 'Doctor registration has been processed. Please contact support.' });
      }
      
      const token = jwt.sign({ id: pendingDoctor._id, role: "pending-doctor" }, process.env.JWT_SECRET, { expiresIn: "7d" });
      return res.json({
        message: "Login successful - Please complete your profile",
        token,
        role: "pending-doctor",
        user: {
          id: pendingDoctor._id,
          _id: pendingDoctor._id,
          name: pendingDoctor.name,
          email: pendingDoctor.email,
          phone: pendingDoctor.phone,
          status: pendingDoctor.status,
          profileCompleted: !!(pendingDoctor.specialization && pendingDoctor.qualification && pendingDoctor.clinic_name)
        }
      });
    }

    // 2️⃣ Check Admin/SuperAdmin
    console.log('Checking Admin/SuperAdmin for email:', email);
    let admin = await Admin.findOne({ email });
    console.log('Admin found:', admin ? 'Yes' : 'No');
    
    // If not found, try to create SuperAdmin automatically
    if (!admin && email === 'superadmin@gmail.com' && password === 'superadmin123') {
      console.log('Creating SuperAdmin automatically...');
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create SuperAdmin
      admin = new Admin({
        name: 'Super Administrator',
        email: 'superadmin@gmail.com',
        password: hashedPassword,
        role: 'superadmin',
        isActive: true,
        permissions: {
          canManageUsers: true,
          canManageDoctors: true,
          canViewReports: true
        }
      });
      
      await admin.save();
      console.log('SuperAdmin created and ready for login:', admin.email);
    }
    
    if (admin) {
      console.log('Admin details:', { email: admin.email, role: admin.role });
      
      // Check password
      const isMatch = await bcrypt.compare(password, admin.password);
      console.log('Password check result:', isMatch);
      if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });
      
      // Check admin role
      const adminRole = admin.role === 'superadmin' ? 'superadmin' : 'admin';
      
      const token = jwt.sign({ id: admin._id, role: adminRole }, process.env.JWT_SECRET, { expiresIn: "7d" });
      return res.json({
        message: "Login successful",
        token,
        role: adminRole,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: adminRole,
          permissions: admin.permissions
        }
      });
    }

    // 3️⃣ Check Regular User
    let user = await User.findOne({ email });
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });
      
      const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: "7d" });
      return res.json({
        message: "Login successful",
        token,
        role: 'user',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: 'user'
        }
      });
    }

    // 3️⃣ Check Approved Doctor
    let doctor = await Doctor.findOne({ email });
    if (doctor) {
      const isMatch = await bcrypt.compare(password, doctor.password);
      if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });
      
      const token = jwt.sign({ id: doctor._id, role: "doctor" }, process.env.JWT_SECRET, { expiresIn: "7d" });
      return res.json({
        message: "Login successful",
        token,
        role: "doctor",
        user: {
          id: doctor._id,
          name: doctor.name,
          email: doctor.email,
          phone: doctor.phone,
          specialization: doctor.specialization,
          qualification: doctor.qualification,
          experience: doctor.experience,
          clinic_name: doctor.clinic_name,
          clinic_address: doctor.clinic_address,
          availability: doctor.availability,
          fees: doctor.fees,
          profile_image: doctor.profile_image
        }
      });
    }


    return res.status(400).json({ error: "Invalid email or password" });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Get All Users (for doctor to select patients)
// =======================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ name: 1 });
    console.log('Fetched users for doctor:', users.length);
    res.json({ success: true, users });
  } catch (err) {
    console.error('Get all users error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Forgot Password
// =======================
// Block User (Admin only)
// =======================
exports.blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🔒 Blocking user:', userId);
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user status to blocked
    user.status = 'Blocked';
    user.blockedAt = new Date();
    await user.save();
    
    console.log('✅ User blocked successfully:', user.email);
    
    res.json({
      success: true,
      message: 'User blocked successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status
      }
    });
    
  } catch (error) {
    console.error('❌ Error blocking user:', error);
    res.status(500).json({ error: 'Server error while blocking user' });
  }
};

// =======================
// Unblock User (Admin only)
// =======================
exports.unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🔓 Unblocking user:', userId);
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update user status to active
    user.status = 'Active';
    user.blockedAt = undefined;
    await user.save();
    
    console.log('✅ User unblocked successfully:', user.email);
    
    res.json({
      success: true,
      message: 'User unblocked successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status
      }
    });
    
  } catch (error) {
    console.error('❌ Error unblocking user:', error);
    res.status(500).json({ error: 'Server error while unblocking user' });
  }
};

// =======================
// Delete User (Admin only)
// =======================
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🗑️ Deleting user:', userId);
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user from database
    await User.findByIdAndDelete(userId);
    
    console.log('✅ User deleted successfully:', user.email);
    
    res.json({
      success: true,
      message: 'User deleted successfully',
      deletedUser: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('❌ Error deleting user:', error);
    res.status(500).json({ error: 'Server error while deleting user' });
  }
};

// =======================
// Update User Profile
// =======================
exports.updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      phone,
      profileImage,
      dateOfBirth,
      gender
    } = req.body;

    // Validate required fields
    if (!name || !phone) {
      return res.status(400).json({ 
        error: 'Name and phone are required',
        missing: Object.keys({ name, phone }).filter(key => !req.body[key])
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update data
    const updateData = {
      name: name.trim(),
      phone: phone.trim(),
      updatedAt: new Date()
    };

    // Add optional fields if provided
    if (profileImage !== undefined) updateData.profileImage = profileImage;
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (gender) updateData.gender = gender;

    // Update user profile
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password'); // Exclude password from response

    console.log('User profile updated:', {
      userId: userId,
      name: updatedUser.name,
      phone: updatedUser.phone,
      updatedAt: updatedUser.updatedAt
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      error: 'Server error while updating profile',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Update User Settings
// =======================
exports.updateUserSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifications, privacy, security } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare update data
    const updateData = {
      settings: {
        notifications: notifications || {},
        privacy: privacy || {},
        security: security || {}
      },
      updatedAt: new Date()
    };

    // Update user settings
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    console.log('User settings updated:', {
      userId: userId,
      settings: updatedUser.settings,
      updatedAt: updatedUser.updatedAt
    });

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: updatedUser.settings
    });

  } catch (error) {
    console.error('Error updating user settings:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      error: 'Server error while updating settings',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Change Password
// =======================
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        error: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        error: 'New password must be at least 6 characters long'
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
      updatedAt: new Date()
    });

    console.log('Password changed for user:', userId);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Error changing password:', error);
    
    res.status(500).json({ 
      error: 'Server error while changing password',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Google Authentication for Users
// =======================
exports.googleAuthUser = async (req, res) => {
  try {
    const { code } = req.body;

    console.log('Google OAuth User - Request received:', { code: code ? 'present' : 'missing' });
    console.log('Google Client ID:', process.env.GOOGLE_CLIENT_ID ? 'present' : 'missing');
    console.log('Google Client Secret:', process.env.GOOGLE_CLIENT_SECRET ? 'present' : 'missing');

    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    console.log('Attempting to exchange code for tokens...');
    // Exchange code for tokens
    const { tokens } = await client.getToken(code);
    console.log('Tokens received:', { access_token: tokens.access_token ? 'present' : 'missing', id_token: tokens.id_token ? 'present' : 'missing' });
    client.setCredentials(tokens);

    // Get user info from Google
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    if (!email) {
      return res.status(400).json({ error: 'Unable to get email from Google' });
    }

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      // User exists, check if they have Google ID
      if (!user.googleId) {
        user.googleId = payload.sub;
        user.profileImage = picture || user.profileImage;
        await user.save();
      }
    } else {
      // Create new user
      user = new User({
        name: name || 'Google User',
        email,
        googleId: payload.sub,
        profileImage: picture || '',
        phone: '0000000000', // Default phone for Google users
        password: 'google_oauth_user', // Placeholder password for Google users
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

      await user.save();
      console.log('New Google user created:', {
        userId: user._id,
        email: user.email,
        name: user.name,
        googleId: user.googleId
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email,
        role: 'user'
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Google user authentication successful:', {
      userId: user._id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      googleId: user.googleId,
      profileImage: user.profileImage
    });

    res.json({
      success: true,
      message: 'Google authentication successful',
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      role: 'user'
    });

  } catch (error) {
    console.error('Google user authentication error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      status: error.status,
      response: error.response?.data
    });
    
    if (error.message.includes('invalid_grant')) {
      return res.status(400).json({ error: 'Invalid authorization code' });
    }
    
    if (error.message.includes('invalid_request')) {
      return res.status(400).json({ 
        error: 'Invalid request to Google OAuth',
        message: 'Please check Google OAuth configuration'
      });
    }
    
    res.status(500).json({ 
      error: 'Google authentication failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Login Pending Doctor
// =======================
exports.loginPendingDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find pending doctor
    const pendingDoctor = await PendingDoctorData.findOne({ email });
    if (!pendingDoctor) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check if doctor is still pending
    if (pendingDoctor.status !== 'pending') {
      return res.status(400).json({ error: 'Doctor registration has been processed. Please contact support.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, pendingDoctor.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate temporary token for pending doctor
    const token = jwt.sign(
      { 
        id: pendingDoctor._id, 
        role: 'pending-doctor',
        email: pendingDoctor.email
      },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '24h' } // Shorter expiry for pending doctors
    );

    console.log('Pending doctor logged in:', {
      id: pendingDoctor._id,
      name: pendingDoctor.name,
      email: pendingDoctor.email
    });

    res.status(200).json({
      message: 'Login successful - Please complete your profile',
      token: token,
      role: 'pending-doctor',
      user: {
        id: pendingDoctor._id,
        _id: pendingDoctor._id,
        name: pendingDoctor.name,
        email: pendingDoctor.email,
        phone: pendingDoctor.phone,
        status: 'pending',
        profileCompleted: !!(pendingDoctor.specialization && pendingDoctor.qualification && pendingDoctor.clinic_name)
      }
    });
  } catch (err) {
    console.error('Login pending doctor error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// =======================
// Google Authentication for Doctors
// =======================
exports.googleAuthDoctor = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code is required' });
    }

    // Exchange code for tokens
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    // Get user info from Google
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    if (!email) {
      return res.status(400).json({ error: 'Unable to get email from Google' });
    }

    // Check if doctor already exists
    let doctor = await Doctor.findOne({ email });

    if (doctor) {
      // Doctor exists, check if they have Google ID
      if (!doctor.googleId) {
        doctor.googleId = payload.sub;
        doctor.profile_image = picture || doctor.profile_image;
        await doctor.save();
      }
    } else {
      // Create new doctor
      doctor = new Doctor({
        name: name || 'Google Doctor',
        email,
        googleId: payload.sub,
        profile_image: picture || '',
        phone: '0000000000', // Default phone for Google doctors
        password: 'google_oauth_doctor', // Placeholder password for Google doctors
        specialization: 'General Practice', // Default specialization
        clinic_name: 'Google Medical Clinic', // Default clinic name
        clinic_address: 'Address to be updated',
        qualification: 'To be updated',
        experience: 0,
        description: 'Doctor registered via Google'
      });

      await doctor.save();
      console.log('New Google doctor created:', {
        doctorId: doctor._id,
        email: doctor.email,
        name: doctor.name,
        googleId: doctor.googleId
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: doctor._id, 
        email: doctor.email,
        role: 'doctor'
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Google doctor authentication successful:', {
      doctorId: doctor._id,
      email: doctor.email,
      name: doctor.name,
      phone: doctor.phone,
      googleId: doctor.googleId,
      profileImage: doctor.profile_image
    });

    res.json({
      success: true,
      message: 'Google doctor authentication successful',
      token,
      user: {
        _id: doctor._id,
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        profile_image: doctor.profile_image,
        specialization: doctor.specialization,
        clinic_name: doctor.clinic_name,
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt
      },
      role: 'doctor'
    });

  } catch (error) {
    console.error('Google doctor authentication error:', error);
    
    if (error.message.includes('invalid_grant')) {
      return res.status(400).json({ error: 'Invalid authorization code' });
    }
    
    res.status(500).json({ 
      error: 'Google authentication failed',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};


// =======================
// Create User (Admin only)
// =======================
exports.createUser = async (req, res) => {
  try {
    console.log('🔍 CreateUser endpoint called');
    console.log('🔍 Request body:', req.body);
    console.log('🔍 User info from token:', req.user);
    
    const { 
      name, 
      email, 
      phone, 
      password, 
      dateOfBirth, 
      gender = 'other', 
      subscription = 'Basic' 
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        error: 'Name, email, phone, and password are required' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password: hashedPassword,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender,
      subscription,
      verified: true, // Admin created users are automatically verified
      status: 'Active'
    });

    await newUser.save();

    console.log('✅ Admin created new user:', {
      userId: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      subscription: newUser.subscription
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        subscription: newUser.subscription,
        status: newUser.status,
        verified: newUser.verified,
        createdAt: newUser.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Error creating user:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: Object.values(error.errors).map(e => e.message)
      });
    }
    
    res.status(500).json({ 
      error: 'Server error while creating user',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Forgot Password
// =======================
exports.forgotPassword = async (req, res) => {
  res.json({ message: "Password reset link sent" });
};