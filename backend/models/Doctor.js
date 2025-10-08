const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  googleId: { type: String, unique: true, sparse: true },
  // Additional profile fields
  specialization: { type: String, default: '' },
  qualification: { type: String, default: '' },
  experience: { type: String, default: '' },
  clinic_name: { type: String, default: '' },
  clinic_address: { type: String, default: '' },
  availability: { type: String, default: '' },
  fees: { type: String, default: '' },
  profile_image: { type: String, default: '' },
  // New description field
  description: { type: String, default: '', maxlength: 2000 },
  // Certificate fields
  certificate: {
    file: { type: String, default: '' }, // PDF file path
    fileName: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    uploadedAt: { type: Date },
    verificationStatus: { 
      type: String, 
      enum: ['pending', 'verified', 'rejected', 'not_uploaded'], 
      default: 'not_uploaded' 
    },
    verificationScore: { type: Number, default: 0 }, // ML confidence score
    verificationMethod: { type: String, default: '' }, // 'ml', 'manual'
    verificationNotes: { type: String, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    verifiedAt: { type: Date }
  },
  // Rating fields
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  // Settings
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

module.exports = mongoose.model('Doctor', doctorSchema);