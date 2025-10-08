// Create a test pending doctor for email functionality testing
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const PendingDoctorData = require('./models/PendingDoctorData');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const createTestDoctor = async () => {
  try {
    await connectDB();
    
    // Check if test doctor already exists
    const existingTestDoctor = await PendingDoctorData.findOne({ 
      email: 'testdoctor@gmail.com' 
    });
    
    if (existingTestDoctor) {
      console.log('✅ Test doctor already exists:');
      console.log('   ID:', existingTestDoctor._id);
      console.log('   Name:', existingTestDoctor.name);
      console.log('   Email:', existingTestDoctor.email);
      console.log('   Status:', existingTestDoctor.status);
      await mongoose.disconnect();
      return;
    }
    
    // Create hash password
    const hashedPassword = await bcrypt.hash('test123', 10);
    
    // Create test doctor data
    const testDoctorData = new PendingDoctorData({
      name: 'Test Doctor User',
      email: 'testdoctor@gmail.com',
      phone: '9876543210',
      password: hashedPassword,
      specialization: 'General Medicine',
      qualification: 'MBBS, MD',
      experience: '5 years',
      clinic_name: 'Test Health Clinic',
      clinic_address: 'Test Address, Test City',
      availability: 'Mon-Fri 9AM-6PM',
      fees: '500',
      description: 'Test doctor for email functionality verification',
      status: 'pending'
    });
    
    const savedTestDoctor = await testDoctorData.save();
    
    console.log('✅ Test pending doctor created successfully:');
    console.log('   ID:', savedTestDoctor._id);
    console.log('   Name:', savedTestDoctor.name);
    console.log('   Email:', savedTestDoctor.email);
    console.log('   Phone:', savedTestDoctor.phone);
    console.log('   Specialization:', savedTestDoctor.specialization);
    console.log('   Status:', savedTestDoctor.status);
    
    console.log('\n📧 Now you can test email functionality!');
    console.log('   Email will be sent to:', savedTestDoctor.email);
    console.log('   Doctor ID for testing:', savedTestDoctor._id);
    
  } catch (error) {
    console.error('❌ Error creating test doctor:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  }
};

createTestDoctor();
