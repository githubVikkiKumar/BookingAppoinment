const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Doctor', 
    required: true 
  },
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  rating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  review: { 
    type: String, 
    maxlength: 500 
  },
  patientName: { 
    type: String, 
    required: true 
  },
  appointmentId: { 
    type: String, 
    required: false,
    default: null 
  }
}, { timestamps: true });

// Ensure one rating per patient per doctor
ratingSchema.index({ doctorId: 1, patientId: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);