const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare';
    console.log('🔗 Attempting to connect to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log("✅ MongoDB Connected Successfully");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed", err);
    console.log('🔧 Please check your MongoDB connection string in .env file');
    process.exit(1);
  }
};

module.exports = connectDB;
