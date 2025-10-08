const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    // Optional: Verify user still exists in database
    let userExists = false;
    
    if (decoded.role === 'user') {
      userExists = await User.findById(decoded.id);
    } else if (decoded.role === 'doctor') {
      userExists = await Doctor.findById(decoded.id);
    } else if (decoded.role === 'admin' || decoded.role === 'superadmin') {
      userExists = await Admin.findById(decoded.id);
    }
    
    if (!userExists) {
      console.log('❌ User not found in database for ID:', decoded.id, 'Role:', decoded.role);
      return res.status(401).json({ error: 'User not found' });
    }
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Admin authentication middleware
const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user is admin or superadmin
    if (decoded.role !== 'admin' && decoded.role !== 'superadmin') {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }
    
    // Verify user exists in database
    const userExists = await Admin.findById(decoded.id);
    
    if (!userExists) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Verify token middleware
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.userId = decoded.id;
    req.userRole = decoded.role;
    
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Verify doctor middleware
const verifyDoctor = async (req, res, next) => {
  try {
    if (req.userRole !== 'doctor') {
      return res.status(403).json({ error: 'Access denied. Doctor privileges required.' });
    }
    
    // Verify doctor exists in database and attach to request
    const doctor = await Doctor.findById(req.userId);
    
    if (!doctor) {
      return res.status(401).json({ error: 'Doctor not found' });
    }
    
    req.doctorId = doctor._id;
    req.doctor = doctor;
    next();
  } catch (error) {
    console.error('Doctor verification error:', error);
    res.status(403).json({ error: 'Access denied. Doctor privileges required.' });
  }
};

module.exports = { auth, adminAuth, verifyToken, verifyDoctor };