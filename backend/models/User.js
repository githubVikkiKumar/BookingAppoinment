const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  
  // Profile information
  profileImage: { type: String, default: '' },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
  
  // User status and subscription
  status: { 
    type: String, 
    enum: ['Active', 'Blocked', 'Inactive', 'Suspended'], 
    default: 'Active' 
  },
  subscription: { 
    type: String, 
    enum: ['Free', 'Basic', 'Premium'], 
    default: 'Basic' 
  },
  verified: { type: Boolean, default: true },
  blockedAt: { type: Date },
  lastLogin: { type: Date },
  
  // User settings
  settings: {
    notifications: {
      emailNotifications: { type: Boolean, default: true },
      smsNotifications: { type: Boolean, default: false },
      appointmentReminders: { type: Boolean, default: true },
      prescriptionUpdates: { type: Boolean, default: true },
      paymentNotifications: { type: Boolean, default: true },
      doctorUpdates: { type: Boolean, default: true }
    },
    privacy: {
      dataSharing: { type: Boolean, default: false },
      analytics: { type: Boolean, default: true },
      marketingCommunications: { type: Boolean, default: false },
      profileVisibility: { type: Boolean, default: true },
      medicalDataSharing: { type: Boolean, default: false }
    },
    security: {
      twoFactorAuth: { type: Boolean, default: false },
      loginNotifications: { type: Boolean, default: true },
      sessionTimeout: { type: Number, default: 30 }
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
