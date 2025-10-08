const mongoose = require('mongoose');

const rejectedDoctorDataSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  googleId: {
    type: String,
    default: null
  },
  specialization: {
    type: String,
    default: ''
  },
  qualification: {
    type: String,
    default: ''
  },
  experience: {
    type: String,
    default: ''
  },
  clinic_name: {
    type: String,
    default: ''
  },
  clinic_address: {
    type: String,
    default: ''
  },
  availability: {
    type: String,
    default: ''
  },
  fees: {
    type: String,
    default: ''
  },
  profile_image: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  certificate: {
    file: {
      type: String,
      default: ''
    },
    fileName: {
      type: String,
      default: ''
    },
    fileSize: {
      type: Number,
      default: 0
    },
    uploadedAt: {
      type: Date,
      default: null
    },
    verificationStatus: {
      type: String,
      enum: ['not_uploaded', 'pending', 'verified', 'rejected'],
      default: 'not_uploaded'
    },
    verificationScore: {
      type: Number,
      default: 0
    },
    verificationMethod: {
      type: String,
      default: ''
    },
    verificationNotes: {
      type: String,
      default: ''
    },
    verifiedBy: {
      type: String,
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    }
  },
  status: {
    type: String,
    enum: ['rejected'],
    default: 'rejected'
  },
  rejectedBy: {
    type: String,
    default: null
  },
  rejectionReason: {
    type: String,
    required: true
  },
  rejectedAt: {
    type: Date,
    default: Date.now
  },
  originalPendingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PendingDoctorData',
    default: null
  }
}, {
  timestamps: true
});

// Index for better performance
rejectedDoctorDataSchema.index({ email: 1 });
rejectedDoctorDataSchema.index({ status: 1 });
rejectedDoctorDataSchema.index({ rejectedAt: -1 });

module.exports = mongoose.model('RejectedDoctorData', rejectedDoctorDataSchema);
