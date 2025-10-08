const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  patientName: { type: String, required: true },
  patientEmail: { type: String },
  patientPhone: { type: String },
  notes: { type: String },
  medicines: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
  }]
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);


