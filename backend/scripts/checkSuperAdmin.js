const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

const checkSuperAdmin = async () => {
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
      console.log('Is Active:', superAdmin.isActive);
      console.log('Created At:', superAdmin.createdAt);
    } else {
      console.log('SuperAdmin not found in database');
    }

  } catch (error) {
    console.error('Error checking SuperAdmin:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the script
checkSuperAdmin();
