// models/Appointment.js (continued)
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientName: { type: String, required: true },
  patientEmail: { type: String, required: true },
  patientPhone: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  doctorName: { type: String, required: true },
  
  appointmentDate: { type: Date, required: true },
  appointmentTime: { type: String, required: true },
  appointmentType: { 
    type: String, 
    enum: ['in-person', 'video', 'phone'], 
    required: true 
  },
  
  symptoms: { type: String, required: true },
  medicalHistory: { type: String, default: '' },
  emergencyContact: { type: String, required: true },
  
  consultationFee: { type: Number, required: true },
  paymentMethod: { 
    type: String, 
    enum: ['card', 'upi', 'netbanking', 'wallet', 'cash'], 
    required: true 
  },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'failed', 'refunded'], 
    default: 'pending' 
  },
  appointmentStatus: { 
    type: String, 
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled'], 
    default: 'scheduled' 
  },
  
  notes: { type: String, default: '' },
  prescription: { type: String, default: '' },
  followUpDate: { type: Date }
}, { 
  timestamps: true 
});

// Ensure a doctor cannot have two appointments in the same date+time slot
appointmentSchema.index({ doctorId: 1, appointmentDate: 1, appointmentTime: 1 }, { unique: true });
appointmentSchema.index({ userId: 1, appointmentDate: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);