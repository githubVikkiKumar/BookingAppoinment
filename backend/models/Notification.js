const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  type: { type: String, enum: ['appointment', 'profile_view', 'update', 'alert'], default: 'update' },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);


