const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
require('dotenv').config();

const createSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if SuperAdmin already exists
    const existingSuperAdmin = await Admin.findOne({ email: 'superadmin@gmail.com' });
    
    if (existingSuperAdmin) {
      console.log('SuperAdmin already exists:', existingSuperAdmin.email);
      
      // Update password if needed
      const hashedPassword = await bcrypt.hash('superadmin123', 10);
      existingSuperAdmin.password = hashedPassword;
      existingSuperAdmin.role = 'superadmin';
      await existingSuperAdmin.save();
      console.log('SuperAdmin password updated');
    } else {
      // Create new SuperAdmin
      const hashedPassword = await bcrypt.hash('superadmin123', 10);
      
      const superAdmin = new Admin({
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

      await superAdmin.save();
  console.log('SuperAdmin created successfully:', superAdmin.email);
  
    }

    console.log('SuperAdmin setup completed');
  } catch (error) {
    console.error('Error creating SuperAdmin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the script
createSuperAdmin();
