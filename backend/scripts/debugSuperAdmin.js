const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
require('dotenv').config();

const debugSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find SuperAdmin
    const superAdmin = await Admin.findOne({ email: 'superadmin@gmail.com' });
    
    if (superAdmin) {
      console.log('SuperAdmin found:');
      console.log('Email:', superAdmin.email);
      console.log('Name:', superAdmin.name);
      console.log('Role:', superAdmin.role);
      console.log('Password hash exists:', !!superAdmin.password);
      
      // Test password
      const testPassword = await bcrypt.compare('superadmin123', superAdmin.password);
      console.log('Password test result:', testPassword);
      
    } else {
      console.log('SuperAdmin not found');
      
      // Create new SuperAdmin
      const hashedPassword = await bcrypt.hash('superadmin123', 10);
      console.log('Creating new SuperAdmin...');
      
      const newSuperAdmin = new Admin({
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
      
      await newSuperAdmin.save();
      console.log('SuperAdmin created successfully');  
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

debugSuperAdmin();
