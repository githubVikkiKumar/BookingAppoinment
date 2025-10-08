const express = require('express');
const { auth } = require('../middleware/auth');
const Prescription = require('../models/Prescription');

const router = express.Router();

// Get prescriptions by patient email
router.get('/patient/:email', auth, async (req, res) => {
  try {
    const { email } = req.params;
    
    console.log('🔍 Fetching prescriptions for email:', email);
    console.log('🔍 User making request:', req.user);
    console.log('🔍 User email from token:', req.user.email);
    
    // Verify user access - check if user is admin or if the email matches
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      // For regular users, we need to get their email from the database
      const User = require('../models/User');
      const user = await User.findById(req.user.id);
      
      if (!user) {
        console.log('❌ User not found in database');
        return res.status(403).json({ error: 'User not found' });
      }
      
      if (user.email.toLowerCase() !== email.toLowerCase()) {
        console.log('❌ Access denied - email mismatch');
        console.log('❌ Requested email:', email);
        console.log('❌ User email from database:', user.email);
        return res.status(403).json({ error: 'Access denied' });
      }
      
      console.log('✅ Email match confirmed:', user.email);
    }
    
    console.log('🔍 Searching prescriptions with patientEmail:', email);
    const prescriptions = await Prescription.find({ 
      patientEmail: { $regex: new RegExp(`^${email}$`, 'i') }
    })
      .populate('doctorId', 'name specialization')
      .sort({ createdAt: -1 });
    
    console.log('✅ Found prescriptions:', prescriptions.length);
    console.log('✅ Prescriptions data:', prescriptions);
    
    res.json({
      success: true,
      prescriptions,
      total: prescriptions.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching prescriptions:', error);
    res.status(500).json({ error: 'Server error while fetching prescriptions' });
  }
});

// Get prescriptions by doctor ID (for /api/medical/:doctorId/prescriptions)
router.get('/:doctorId/prescriptions', auth, async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    // Verify doctor access
    if (req.user.role !== 'admin' && req.user.id !== doctorId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const prescriptions = await Prescription.find({ doctorId })
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      prescriptions,
      total: prescriptions.length
    });
    
  } catch (error) {
    console.error('Error fetching doctor prescriptions:', error);
    res.status(500).json({ error: 'Server error while fetching prescriptions' });
  }
});

// Create new prescription (for /api/medical/:doctorId/prescriptions)
router.post('/:doctorId/prescriptions', auth, async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { userId, patientName, patientEmail, patientPhone, notes, medicines } = req.body;
    
    console.log('🔍 Creating prescription request:', {
      doctorId,
      userId,
      patientName,
      patientEmail,
      patientPhone,
      notes,
      medicines
    });
    
    console.log('🔍 Patient email being saved:', patientEmail);
    
    // Verify doctor access
    if (req.user.role !== 'admin' && req.user.id !== doctorId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Validate required fields
    if (!userId || !patientName || !patientEmail || !medicines || medicines.length === 0) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['userId', 'patientName', 'patientEmail', 'medicines']
      });
    }
    
    // Validate medicines
    const validMedicines = medicines.filter(med => 
      med.name && med.name.trim() !== '' && 
      med.dosage && med.dosage.trim() !== '' &&
      med.frequency && med.frequency.trim() !== '' &&
      med.duration && med.duration.trim() !== ''
    );
    
    if (validMedicines.length === 0) {
      return res.status(400).json({ error: 'At least one valid medicine is required' });
    }
    
    // Create prescription
    const prescription = new Prescription({
      doctorId,
      userId,
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim().toLowerCase(),
      patientPhone: patientPhone ? patientPhone.trim() : '',
      notes: notes ? notes.trim() : '',
      medicines: validMedicines
    });
    
    const savedPrescription = await prescription.save();
    
    // Populate the saved prescription
    const populatedPrescription = await Prescription.findById(savedPrescription._id)
      .populate('doctorId', 'name specialization')
      .populate('userId', 'name email phone');
    
    console.log('✅ Prescription created successfully:', {
      prescriptionId: savedPrescription._id,
      doctorId,
      patientName,
      patientEmail,
      medicinesCount: validMedicines.length,
      createdAt: savedPrescription.createdAt
    });
    
    console.log('🔍 Prescription saved with patientEmail:', savedPrescription.patientEmail);
    
    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      prescription: populatedPrescription
    });
    
  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({ error: 'Server error while creating prescription' });
  }
});

module.exports = router;
