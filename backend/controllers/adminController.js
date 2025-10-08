const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');

// =======================
// Register Admin
// =======================
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if email already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new admin
    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    });

    await newAdmin.save();

    console.log('Admin registered:', newAdmin.name);
    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role
      }
    });
  } catch (err) {
    console.error('Register admin error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Login Admin
// =======================
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find admin by email
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({
      message: "Login successful",
      token,
      role: "admin",
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    console.error('Login admin error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Get Admin Profile
// =======================
exports.getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password');
    
    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json({
      success: true,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt
      }
    });
  } catch (err) {
    console.error('Get admin profile error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Update Admin Profile
// =======================
exports.updateAdminProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const adminId = req.user.id;

    // Check if email is being changed and if it already exists
    if (email) {
      const existingAdmin = await Admin.findOne({ email, _id: { $ne: adminId } });
      if (existingAdmin) {
        return res.status(400).json({ error: "Email already exists" });
      }
    }

    const updatedAdmin = await Admin.findByIdAndUpdate(
      adminId,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedAdmin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      admin: {
        id: updatedAdmin._id,
        name: updatedAdmin.name,
        email: updatedAdmin.email,
        role: updatedAdmin.role
      }
    });
  } catch (err) {
    console.error('Update admin profile error:', err);
    res.status(500).json({ error: "Server error" });
  }
};

// =======================
// Get Dashboard Statistics
// =======================
exports.getDashboardStats = async (req, res) => {
  try {
    console.log('🔍 Fetching dashboard statistics...');

    // Get current date and last month date for comparison
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get total counts
    const totalUsers = await User.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    // Get last month counts for comparison
    const lastMonthUsers = await User.countDocuments({
      createdAt: { $lt: currentMonth }
    });
    const lastMonthDoctors = await Doctor.countDocuments({
      createdAt: { $lt: currentMonth }
    });
    const lastMonthAppointments = await Appointment.countDocuments({
      createdAt: { $lt: currentMonth }
    });

    // Calculate percentage changes
    const usersChange = lastMonthUsers > 0 
      ? ((totalUsers - lastMonthUsers) / lastMonthUsers * 100).toFixed(1)
      : 0;
    const doctorsChange = lastMonthDoctors > 0 
      ? ((totalDoctors - lastMonthDoctors) / lastMonthDoctors * 100).toFixed(1)
      : 0;
    const appointmentsChange = lastMonthAppointments > 0 
      ? ((totalAppointments - lastMonthAppointments) / lastMonthAppointments * 100).toFixed(1)
      : 0;

    // Calculate total revenue from payments
    const totalRevenueResult = await Payment.aggregate([
      {
        $match: { status: 'completed' }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' }
        }
      }
    ]);

    const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].totalRevenue : 0;
    
    // Debug: Log payment statistics
    const paymentStats = await Payment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    
    console.log('💳 Payment Statistics:', paymentStats);

    // Calculate last month revenue for comparison
    const lastMonthRevenueResult = await Payment.aggregate([
      {
        $match: { 
          status: 'completed',
          createdAt: { $lt: currentMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' }
        }
      }
    ]);

    const lastMonthRevenue = lastMonthRevenueResult.length > 0 ? lastMonthRevenueResult[0].totalRevenue : 0;
    const revenueChange = lastMonthRevenue > 0 
      ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1)
      : 0;

    // Get recent appointments (last 10)
    const recentAppointments = await Appointment.find({})
      .populate('userId', 'name email')
      .populate('doctorId', 'name email specialization')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('userId doctorId appointmentDate appointmentTime appointmentStatus paymentStatus createdAt');

    // Get weekly trends for the last 4 weeks
    const fourWeeksAgo = new Date(now.getTime() - (28 * 24 * 60 * 60 * 1000));
    
    // Appointments trend
    const appointmentsTrend = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: fourWeeksAgo }
        }
      },
      {
        $group: {
          _id: {
            week: { $week: '$createdAt' },
            year: { $year: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.week': 1 }
      }
    ]);

    // Revenue trend
    const revenueTrend = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: fourWeeksAgo }
        }
      },
      {
        $group: {
          _id: {
            week: { $week: '$createdAt' },
            year: { $year: '$createdAt' }
          },
          revenue: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.week': 1 }
      }
    ]);

    // Format trends data
    const formattedAppointmentsTrend = appointmentsTrend.map((item, index) => ({
      name: `Week ${index + 1}`,
      appointments: item.count
    }));

    const formattedRevenueTrend = revenueTrend.map((item, index) => ({
      name: `Week ${index + 1}`,
      revenue: item.revenue
    }));

    const dashboardStats = {
      totalUsers,
      totalDoctors,
      totalAppointments,
      totalRevenue,
      usersChange: `${usersChange > 0 ? '+' : ''}${usersChange}%`,
      doctorsChange: `${doctorsChange > 0 ? '+' : ''}${doctorsChange}%`,
      appointmentsChange: `${appointmentsChange > 0 ? '+' : ''}${appointmentsChange}%`,
      revenueChange: `${revenueChange > 0 ? '+' : ''}${revenueChange}%`,
      recentAppointments,
      appointmentsTrend: formattedAppointmentsTrend,
      revenueTrend: formattedRevenueTrend
    };

    console.log('✅ Dashboard statistics fetched successfully:', {
      totalUsers,
      totalDoctors,
      totalAppointments,
      totalRevenue
    });

    res.json({
      success: true,
      data: dashboardStats
    });

  } catch (error) {
    console.error('❌ Error fetching dashboard statistics:', error);
    res.status(500).json({ 
      error: 'Server error while fetching dashboard statistics',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// =======================
// Create Test Payment (for demo purposes)
// =======================
exports.createTestPayment = async (req, res) => {
  try {
    console.log('🧪 Creating test payment for revenue demo...');
    
    const testPayment = new Payment({
      appointmentId: '507f1f77bcf86cd799439011', // dummy ObjectId
      userId: '507f1f77bcf86cd799439012', // dummy ObjectId
      amount: req.body.amount || 500,
      currency: 'INR',
      method: req.body.method || 'upi',
      status: 'completed',
      transactionId: 'test_txn_' + Date.now(),
      paidAt: new Date()
    });

    await testPayment.save();

    console.log('✅ Test payment created:', {
      id: testPayment._id,
      amount: testPayment.amount,
      status: testPayment.status
    });

    res.json({
      success: true,
      message: 'Test payment created successfully',
      payment: {
        id: testPayment._id,
        amount: testPayment.amount,
        status: testPayment.status,
        transactionId: testPayment.transactionId
      }
    });

  } catch (error) {
    console.error('❌ Error creating test payment:', error);
    res.status(500).json({ 
      error: 'Server error while creating test payment',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};