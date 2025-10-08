const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor');
const PendingDoctorData = require('../models/PendingDoctorData');
const RejectedDoctorData = require('../models/RejectedDoctorData');
const Notification = require('../models/Notification');
const certificateVerification = require('../utils/certificateVerification');
const { sendApprovalEmail, sendRejectionEmail } = require('../utils/emailService');

console.log('📋 Models loaded:', { Doctor, PendingDoctorData, RejectedDoctorData, Notification });

// =====================
// Health Check for Debug
// =====================
exports.healthCheck = async (req, res) => {
  try {
    console.log('🔍 Health check called');
    const pendingCount = await PendingDoctorData.countDocuments();
    const doctorCount = await Doctor.countDocuments();
    res.json({
      success: true,
      message: 'Health check successful',
      counts: {
        pendingDoctors: pendingCount,
        approvedDoctors: doctorCount
      }
    });
  } catch (err) {
    console.error('❌ Health check failed:', err);
    res.status(500).json({ error: 'Health check failed', details: err.message });
  }
};

// =====================
// Upload Certificate with ML Verification
// =====================
exports.uploadCertificate = async (req, res) => {
  try {
    const { doctorId } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No certificate file uploaded' });
    }

    if (!doctorId) {
      return res.status(400).json({ error: 'Doctor ID is required' });
    }

    // Check if we have auth token for verification
    const token = req.headers.authorization?.split(' ')[1];
    let isAuthenticated = false;
    
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        isAuthenticated = true;
      } catch (e) {
        // Token invalid, continue without auth
      }
    }

    // Check if doctor exists in main collection or pending collection
    let doctor = await Doctor.findById(doctorId);
    let isPendingDoctor = false;
    
    if (!doctor) {
      // Check pending doctors
      const pendingDoctor = await PendingDoctorData.findById(doctorId);
      if (pendingDoctor) {
        doctor = pendingDoctor;
        isPendingDoctor = true;
      } else {
        return res.status(404).json({ error: 'Doctor not found' });
      }
    }

    console.log('📄 Starting certificate upload and ML verification...');
    console.log('File:', req.file.originalname, 'Size:', req.file.size);

    // Perform ML-based verification
    const mlVerification = await certificateVerification.analyzeCertificate(
      req.file.path, 
      req.file.originalname
    );

    console.log('🤖 ML Verification Result:', mlVerification);

    // Generate verification report
    const verificationReport = certificateVerification.generateVerificationReport(mlVerification);

    // Update doctor with certificate information
    const certificateData = {
      file: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploadedAt: new Date(),
      verificationStatus: mlVerification.isAuthentic ? 'verified' : 'rejected',
      verificationScore: mlVerification.confidenceScore,
      verificationMethod: 'ml',
      verificationNotes: verificationReport.recommendations.join('; '),
      verifiedBy: null,
      verifiedAt: new Date()
    };

    doctor.certificate = certificateData;
    await doctor.save();

    console.log('✅ Certificate processed successfully:', {
      doctorId: doctor._id,
      fileName: req.file.originalname,
      verificationStatus: certificateData.verificationStatus,
      confidenceScore: certificateData.verificationScore,
      isPendingDoctor: isPendingDoctor
    });

    // Create notification for admin about certificate verification (only for main doctors)
    if (!isPendingDoctor) {
      try {
        await Notification.create({
          doctorId: doctorId,
          type: 'certificate',
          message: `Dr. ${doctor.name}'s certificate has been ${mlVerification.isAuthentic ? 'verified' : 'rejected'} by ML system (${Math.round(mlVerification.confidenceScore * 100)}% confidence)`,
          read: false
        });
      } catch (e) {
        console.error('Failed to create notification:', e.message);
      }
    }

    res.status(200).json({
      success: true,
      message: `Certificate ${mlVerification.isAuthentic ? 'verified' : 'rejected'} by ML system`,
      certificate: certificateData,
      mlVerification: {
        isAuthentic: mlVerification.isAuthentic,
        confidenceScore: mlVerification.confidenceScore,
        verificationMethod: mlVerification.verificationMethod,
        report: verificationReport
      }
    });

  } catch (error) {
    console.error('❌ Error processing certificate:', error);
    res.status(500).json({ error: 'Server error while processing certificate' });
  }
};

// =====================
// Register Doctor
// =====================
exports.registerDoctor = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      password, 
      specialization, 
      qualification, 
      experience, 
      clinic_name, 
      clinic_address, 
      availability, 
      fees, 
      description 
    } = req.body;

    console.log('🔍 Doctor registration request received:', {
      name, email, phone, specialization, qualification, experience, clinic_name, clinic_address, availability, fees
    });

    // Check if doctor already exists in main collection
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ error: 'Doctor already exists' });
    }

    // Check if doctor already exists in pending collection
    const existingPendingDoctor = await PendingDoctorData.findOne({ email });
    if (existingPendingDoctor) {
      return res.status(400).json({ error: 'Doctor registration is already pending approval' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new pending doctor data with all fields
    const newPendingDoctor = new PendingDoctorData({
      name: name || '',
      email: email || '',
      phone: phone || '',
      password: hashedPassword,
      specialization: specialization || '',
      qualification: qualification || '',
      experience: experience || '',
      clinic_name: clinic_name || '',
      clinic_address: clinic_address || '',
      availability: availability || '',
      fees: fees || '',
      description: description || '',
      status: 'pending',
      certificate: {
        file: '',
        fileName: '',
        fileSize: 0,
        verificationStatus: 'not_uploaded',
        verificationScore: 0
      },
      averageRating: 0,
      totalRatings: 0
    });

    await newPendingDoctor.save();
    
    console.log('✅ Pending doctor registered successfully:', {
      id: newPendingDoctor._id,
      name: newPendingDoctor.name,
      email: newPendingDoctor.email,
      specialization: newPendingDoctor.specialization,
      clinic_name: newPendingDoctor.clinic_name,
      status: newPendingDoctor.status
    });
    
    res.status(201).json({ 
      message: 'Doctor registration submitted successfully and is pending approval',
      status: 'pending',
      doctorId: newPendingDoctor._id,
      doctor: {
        name: newPendingDoctor.name,
        email: newPendingDoctor.email,
        specialization: newPendingDoctor.specialization,
        clinic_name: newPendingDoctor.clinic_name
      }
    });
  } catch (err) {
    console.error('❌ Error registering pending doctor:', err);
    res.status(500).json({ error: 'Server error while registering doctor' });
  }
};

// =====================
// Get All Doctors (Public Route)
// =====================
exports.getAllDoctors = async (req, res) => {
  try {
    console.log('Fetching all doctors...');
    
    // Fetch all doctors excluding password field
    const doctors = await Doctor.find({}).select('-password').sort({ createdAt: -1 });
    
    console.log(`Found ${doctors.length} doctors`);
    res.status(200).json(doctors);
  } catch (err) {
    console.error('Error fetching all doctors:', err);
    res.status(500).json({ error: 'Server error while fetching doctors' });
  }
};

// =====================
// Approve Pending Doctor
// =====================
exports.approvePendingDoctor = async (req, res) => {
  try {
    console.log('🔍 Approval request received');
    console.log('🔍 Headers:', req.headers);
    console.log('🔍 Body:', req.body);
    console.log('🔍 Params:', req.params);
    console.log('🔍 User object:', req.user || 'No user object');
    
    const { pendingDoctorId } = req.params;
    const { approvedBy } = req.body; // Admin ID who approved

    console.log('🔍 Looking for pending doctor with ID:', pendingDoctorId);
    // Find pending doctor
    const pendingDoctor = await PendingDoctorData.findById(pendingDoctorId);
    if (!pendingDoctor) {
      return res.status(404).json({ error: 'Pending doctor not found' });
    }

    if (pendingDoctor.status !== 'pending') {
      return res.status(400).json({ error: 'Doctor has already been processed' });
    }

    // Check if doctor already exists in main collection
    const existingDoctor = await Doctor.findOne({ email: pendingDoctor.email });
    if (existingDoctor) {
      return res.status(400).json({ error: 'Doctor already exists in main collection' });
    }

    // Create new doctor in main collection with all data
    const newDoctor = new Doctor({
      name: pendingDoctor.name,
      email: pendingDoctor.email,
      phone: pendingDoctor.phone,
      password: pendingDoctor.password,
      googleId: pendingDoctor.googleId,
      specialization: pendingDoctor.specialization || '',
      qualification: pendingDoctor.qualification || '',
      experience: pendingDoctor.experience || '',
      clinic_name: pendingDoctor.clinic_name || '',
      clinic_address: pendingDoctor.clinic_address || '',
      availability: pendingDoctor.availability || '',
      fees: pendingDoctor.fees || '',
      profile_image: pendingDoctor.profile_image || '',
      description: pendingDoctor.description || '',
      certificate: pendingDoctor.certificate || {
        file: '',
        fileName: '',
        fileSize: 0,
        uploadedAt: null,
        verificationStatus: 'not_uploaded',
        verificationScore: 0,
        verificationMethod: '',
        verificationNotes: '',
        verifiedBy: null,
        verifiedAt: null
      },
      averageRating: pendingDoctor.averageRating || 0,
      totalRatings: pendingDoctor.totalRatings || 0,
      settings: pendingDoctor.settings || {
        notifications: {
          emailNotifications: true,
          smsNotifications: false,
          appointmentReminders: true,
          prescriptionUpdates: true,
          paymentNotifications: true,
          doctorUpdates: true
        },
        privacy: {
          dataSharing: false,
          analytics: true,
          marketingCommunications: false,
          profileVisibility: true,
          medicalDataSharing: false
        },
        security: {
          twoFactorAuth: false,
          loginNotifications: true,
          sessionTimeout: 30
        }
      }
    });

    await newDoctor.save();
    console.log('✅ New doctor created in main collection:', newDoctor._id);

    // Delete the pending doctor data since it's now approved and moved to main collection
    try {
      console.log('🗑️ Attempting to delete pending doctor with ID:', pendingDoctor._id);
      console.log('🗑️ Doctor name:', pendingDoctor.name);
      console.log('🗑️ Doctor email:', pendingDoctor.email);
      
      // First, try to find the exact document to ensure it exists
      const docToDelete = await PendingDoctorData.findById(pendingDoctor._id);
      if (!docToDelete) {
        console.log('⚠️ Document not found for deletion with ID:', pendingDoctor._id);
        return;
      }
      
      console.log('🔍 Found document to delete:', {
        id: docToDelete._id,
        name: docToDelete.name,
        email: docToDelete.email
      });
      // AGGRESSIVE DELETION APPROACH - MULTIPLE METHODS
      console.log('🔥 STARTING AGGRESSIVE DELETION');
      
      // Method 1: Standard deleteOne
      const deleteResult1 = await PendingDoctorData.deleteOne({ _id: pendingDoctor._id });
      console.log('📝 Method 1 (deleteOne) result:', deleteResult1);
      
      // Method 2: Delete by email as backup
      const deleteResult2 = await PendingDoctorData.deleteMany({ email: pendingDoctor.email });
      console.log('📝 Method 2 (deleteMany by email) result:', deleteResult2);
      
      // Method 3: Collection level deletion
      const deleteResult3 = await PendingDoctorData.collection.deleteMany({ email: pendingDoctor.email });
      console.log('📝 Method 3 (collection.deleteMany) result:', deleteResult3);
      
      // Verify all are gone
      const remainingByEmail = await PendingDoctorData.countDocuments({ email: pendingDoctor.email });
      const remainingById = await PendingDoctorData.countDocuments({ _id: pendingDoctor._id });
      
      console.log('🔍 Remaining documents:', { byEmail: remainingByEmail, byId: remainingById });
      
      if (remainingByEmail === 0 && remainingById === 0) {
        console.log('✅ AGGRESSIVE DELETION SUCCESS: Document completely removed');
      } else {
        console.log('❌ AGGRESSIVE DELETION FAILED: Document still exists');
      }
      
      console.log('🔥 AGGRESSIVE DELETION COMPLETE');
      
      if (deleteResult1.deletedCount > 0 || deleteResult2.deletedCount > 0 || deleteResult3.deletedCount > 0) {
        console.log('✅ At least one deletion method succeeded');
      } else {
        console.log('❌ All deletion methods failed');
      }
      
    } catch (deleteError) {
      console.error('❌ Failed to remove pending doctor data:', deleteError);
      console.error('❌ Delete error details:', deleteError.message);
      console.error('❌ Delete error stack:', deleteError.stack);
      // Don't fail the whole operation if cleanup fails
      console.log('⚠️ Warning: Pending doctor data cleanup failed but approval succeeded');
    }

    console.log('✅ Doctor approved and moved to main collection:', {
      pendingId: pendingDoctor._id,
      mainId: newDoctor._id,
      name: newDoctor.name,
      email: newDoctor.email,
      approvedBy: approvedBy
    });

    // Send approval email to doctor
    console.log('📧 Sending approval email...');
    const emailResult = await sendApprovalEmail(newDoctor.email, newDoctor.name);
    if (emailResult.success) {
      console.log('✅ Approval email sent successfully to:', emailResult.email);
      console.log('✅ Message ID:', emailResult.messageId);
    } else {
      console.error('❌ Failed to send approval email:', emailResult.error);
    }

    res.status(200).json({
      message: 'Doctor approved successfully and moved to main doctors collection. Pending data removed. Approval email sent.',
      doctor: {
        id: newDoctor._id,
        name: newDoctor.name,
        email: newDoctor.email,
        status: 'approved',
        specialization: newDoctor.specialization
      },
      emailSent: emailResult.success
    });
  } catch (err) {
    console.error('❌ Error approving pending doctor:', err);
    console.error('❌ Error details:', err.message);
    console.error('❌ Error stack:', err.stack);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Reject Pending Doctor
// =====================
exports.rejectPendingDoctor = async (req, res) => {
  try {
    console.log('🔍 Rejection request received');
    console.log('🔍 Headers:', req.headers);
    console.log('🔍 Body:', req.body);
    console.log('🔍 Params:', req.params);
    console.log('🔍 User object:', req.user || 'No user object');
    
    const { pendingDoctorId } = req.params;
    const { rejectedBy, rejectionReason } = req.body;

    console.log('🔍 Looking for pending doctor with ID:', pendingDoctorId);
    
    const pendingDoctor = await PendingDoctorData.findById(pendingDoctorId);
    if (!pendingDoctor) {
      console.log('❌ Pending doctor not found with ID:', pendingDoctorId);
      return res.status(404).json({ error: 'Pending doctor not found' });
    }

    console.log('✅ Found pending doctor:', {
      id: pendingDoctor._id,
      name: pendingDoctor.name,
      email: pendingDoctor.email,
      title: pendingDoctor.title || 'Unknown',
      password: pendingDoctor.password ? '***HIDDEN***' : 'Missing',
      specialization: pendingDoctor.specialization || 'Not specified',
      qualification: pendingDoctor.qualification || 'Not specified',
      certificateStatus: pendingDoctor.certificateStatus || 'Unknown'
    });

    if (pendingDoctor.status !== 'pending') {
      console.log('⚠️ Doctor status is not pending:', pendingDoctor.status);
      return res.status(400).json({ error: 'Doctor has already been processed' });
    }

    console.log('🔍 Creating rejected doctor record...');
    // Create new rejected doctor record with all data
    const newRejectedDoctor = new RejectedDoctorData({
      name: pendingDoctor.name,
      email: pendingDoctor.email,
      phone: pendingDoctor.phone,
      password: pendingDoctor.password,
      googleId: pendingDoctor.googleId,
      specialization: pendingDoctor.specialization || '',
      qualification: pendingDoctor.qualification || '',
      experience: pendingDoctor.experience || '',
      clinic_name: pendingDoctor.clinic_name || '',
      clinic_address: pendingDoctor.clinic_address || '',
      availability: pendingDoctor.availability || '',
      fees: pendingDoctor.fees || '',
      profile_image: pendingDoctor.profile_image || '',
      description: pendingDoctor.description || '',
      certificate: pendingDoctor.certificate || {
        file: '',
        fileName: '',
        fileSize: 0,
        uploadedAt: null,
        verificationStatus: 'not_uploaded',
        verificationScore: 0,
        verificationMethod: '',
        verificationNotes: '',
        verifiedBy: null,
        verifiedAt: null
      },
      status: 'rejected',
      rejectedBy: rejectedBy,
      rejectionReason: rejectionReason,
      rejectedAt: new Date(),
      originalPendingId: pendingDoctor._id
    });

    await newRejectedDoctor.save();
    console.log('✅ Rejected doctor created in rejectedDoctorDatas collection:', newRejectedDoctor._id);

    // Delete the pending doctor data since it's now rejected and moved to rejecteddoctordatas collection
    try {
      console.log('🗑️ Attempting to delete pending doctor with ID:', pendingDoctor._id);
      console.log('🗑️ Doctor name:', pendingDoctor.name);
      console.log('🗑️ Doctor email:', pendingDoctor.email);
      
      // AGGRESSIVE DELETION FOR REJECTION - MULTIPLE METHODS
      console.log('🔥 REJECTION AGGRESSIVE DELETION START');
      
      // Method 1: Standard deleteOne
      const deleteResult1 = await PendingDoctorData.deleteOne({ _id: pendingDoctor._id });
      console.log('📝 Method 1 (deleteOne) result:', deleteResult1);
      
      // Method 2: Delete by email as backup
      const deleteResult2 = await PendingDoctorData.deleteMany({ email: pendingDoctor.email });
      console.log('📝 Method 2 (deleteMany by email) result:', deleteResult2);
      
      // Method 3: Collection level deletion
      const deleteResult3 = await PendingDoctorData.collection.deleteMany({ email: pendingDoctor.email });
      console.log('📝 Method 3 (collection.deleteMany) result:', deleteResult3);
      
      // Verify all are gone
      const remainingByEmail = await PendingDoctorData.countDocuments({ email: pendingDoctor.email });
      const remainingById = await PendingDoctorData.countDocuments({ _id: pendingDoctor._id });
      
      console.log('🔍 Remaining documents:', { byEmail: remainingByEmail, byId: remainingById });
      
      if (remainingByEmail === 0 && remainingById === 0) {
        console.log('✅ REJECTION DELETION SUCCESS: Document completely removed');
      } else {
        console.log('❌ REJECTION DELETION FAILED: Document still exists');
      }
      
      console.log('🔥 REJECTION AGGRESSIVE DELETION COMPLETE');
      
      if (deleteResult1.deletedCount > 0 || deleteResult2.deletedCount > 0 || deleteResult3.deletedCount > 0) {
        console.log('✅ At least one rejection deletion method succeeded');
      } else {
        console.log('❌ All rejection deletion methods failed');
      }
      
    } catch (deleteError) {
      console.error('❌ Failed to remove pending doctor data:', deleteError);
      console.error('❌ Delete error details:', deleteError.message);
      console.error('❌ Delete error stack:', deleteError.stack);
      // Don't fail the whole operation if cleanup fails
      console.log('⚠️ Warning: Pending doctor data cleanup failed but rejection succeeded');
    }

    console.log('✅ Doctor rejected and moved to rejectedDoctorDatas collection:', {
      pendingId: pendingDoctor._id,
      rejectedId: newRejectedDoctor._id,
      name: newRejectedDoctor.name,
      email: newRejectedDoctor.email,
      rejectionReason: rejectionReason
    });

    // Send rejection email to doctor
    console.log('📧 Sending rejection email...');
    const emailResult = await sendRejectionEmail(newRejectedDoctor.email, newRejectedDoctor.name, rejectionReason);
    if (emailResult.success) {
      console.log('✅ Rejection email sent successfully to:', emailResult.email);
      console.log('✅ Message ID:', emailResult.messageId);
    } else {
      console.error('❌ Failed to send rejection email:', emailResult.error);
    }

    res.status(200).json({
      message: 'Doctor registration rejected and moved to rejectedDoctorDatas collection. Pending data removed. Rejection email sent.',
      doctor: {
        id: newRejectedDoctor._id,
        name: newRejectedDoctor.name,
        email: newRejectedDoctor.email,
        status: 'rejected',
        rejectionReason: rejectionReason
      },
      emailSent: emailResult.success
    });
  } catch (err) {
    console.error('❌ Error rejecting pending doctor:', err);
    console.error('❌ Error details:', err.message);
    console.error('❌ Error stack:', err.stack);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Get All Rejected Doctors (Public)
// =====================
exports.getAllRejectedDoctors = async (req, res) => {
  try {
    const rejectedDoctors = await RejectedDoctorData.find({ status: 'rejected' })
      .select('-password')
      .sort({ rejectedAt: -1 });

    res.status(200).json(rejectedDoctors);
  } catch (err) {
    console.error('Error fetching rejected doctors:', err);
    res.status(500).json({ error: 'Server error while fetching rejected doctors' });
  }
};

// =====================
// Get All Pending Doctors (Public)
// =====================
exports.getAllPendingDoctors = async (req, res) => {
  try {
    const pendingDoctors = await PendingDoctorData.find({ status: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json(pendingDoctors);
  } catch (err) {
    console.error('Error fetching pending doctors:', err);
    res.status(500).json({ error: 'Server error while fetching pending doctors' });
  }
};

// =====================
// Get All Pending Doctors for Admin (with full details)
// =====================
exports.getPendingDoctorsForAdmin = async (req, res) => {
  try {
    const pendingDoctors = await PendingDoctorData.find({ status: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });

    // Format the data for admin dashboard
    const formattedDoctors = pendingDoctors.map(doctor => ({
      _id: doctor._id,
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      specialization: doctor.specialization || 'Not specified',
      qualification: doctor.qualification || 'Not specified',
      experience: doctor.experience || 'Not specified',
      clinic_name: doctor.clinic_name || 'Not specified',
      clinic_address: doctor.clinic_address || 'Not specified',
      availability: doctor.availability || 'Not specified',
      fees: doctor.fees || 'Not specified',
      description: doctor.description || 'No description provided',
      certificate: doctor.certificate,
      status: doctor.status,
      createdAt: doctor.createdAt,
      updatedAt: doctor.updatedAt,
      profileCompleted: !!(doctor.specialization && doctor.qualification && doctor.clinic_name)
    }));

    res.status(200).json({
      success: true,
      count: formattedDoctors.length,
      doctors: formattedDoctors
    });
  } catch (err) {
    console.error('Error fetching pending doctors for admin:', err);
    res.status(500).json({ error: 'Server error while fetching pending doctors for admin' });
  }
};

// =====================
// Update Pending Doctor Details
// =====================
exports.updatePendingDoctor = async (req, res) => {
  try {
    const { pendingDoctorId } = req.params;
    const updateData = req.body;

    // Find pending doctor
    const pendingDoctor = await PendingDoctorData.findById(pendingDoctorId);
    if (!pendingDoctor) {
      return res.status(404).json({ error: 'Pending doctor not found' });
    }

    if (pendingDoctor.status !== 'pending') {
      return res.status(400).json({ error: 'Cannot update approved or rejected doctor' });
    }

    // Update the pending doctor data
    const updatedDoctor = await PendingDoctorData.findByIdAndUpdate(
      pendingDoctorId,
      {
        $set: {
          specialization: updateData.specialization,
          qualification: updateData.qualification,
          experience: updateData.experience,
          clinic_name: updateData.clinic_name,
          clinic_address: updateData.clinic_address,
          availability: updateData.availability,
          fees: updateData.fees,
          description: updateData.description,
          certificate: updateData.certificate || pendingDoctor.certificate,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );

    console.log('Pending doctor updated:', {
      id: updatedDoctor._id,
      name: updatedDoctor.name,
      email: updatedDoctor.email,
      specialization: updatedDoctor.specialization
    });

    res.status(200).json({
      message: 'Pending doctor details updated successfully',
      doctor: {
        id: updatedDoctor._id,
        name: updatedDoctor.name,
        email: updatedDoctor.email,
        specialization: updatedDoctor.specialization,
        status: updatedDoctor.status
      }
    });
  } catch (err) {
    console.error('Error updating pending doctor:', err);
    res.status(500).json({ error: 'Server error while updating pending doctor' });
  }
};

// =====================
// Get Doctor Profile by ID
// =====================
exports.getDoctorById = async (req, res) => {
  try {
    // Check if this is a public route (no req.user) or if user has access
    if (req.user && req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const doctor = await Doctor.findById(req.params.id).select('-password');
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    
    res.json(doctor);
  } catch (err) {
    console.error('Error fetching doctor by ID:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Update Doctor Profile by ID
// =====================
exports.updateDoctorById = async (req, res) => {
  try {
    // Make sure the user can only update their own profile
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Only allow updating specific fields
    const allowedUpdates = [
      'specialization',
      'qualification', 
      'experience',
      'clinic_name',
      'clinic_address',
      'availability',
      'fees',
      'profile_image'
    ];

    const updateData = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // Update the doctor profile
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, select: '-password' }
    );

    console.log('Doctor profile updated:', updatedDoctor);
    res.json(updatedDoctor);
  } catch (err) {
    console.error('Error updating doctor profile:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Get Doctor Description
// =====================
exports.getDoctorDescription = async (req, res) => {
  try {
    // Make sure the user can only access their own description
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const doctor = await Doctor.findById(req.params.id).select('description');
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ description: doctor.description || '' });
  } catch (err) {
    console.error('Error fetching doctor description:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Update Doctor Description
// =====================
exports.updateDoctorDescription = async (req, res) => {
  try {
    // Make sure the user can only update their own description
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { description } = req.body;

    if (!description && description !== '') {
      return res.status(400).json({ error: 'Description is required' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Update the doctor description
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { description },
      { new: true, select: '-password' }
    );

    console.log('Doctor description updated for:', updatedDoctor.name);
    res.json({ 
      message: 'Description updated successfully',
      description: updatedDoctor.description 
    });
  } catch (err) {
    console.error('Error updating doctor description:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Track Profile View -> Create Notification for Doctor
// =====================
exports.trackProfileView = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    const viewerName = (req.user && req.user.name) ? req.user.name : 'Someone';
    await Notification.create({
      doctorId,
      type: 'profile_view',
      message: `${viewerName} viewed your profile`,
      read: false,
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('Error tracking profile view:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Get Notifications for Doctor
// =====================
exports.getNotifications = async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    if (req.user.id !== doctorId && req.user.role !== 'admin') {
      console.log('❌ Access denied - user ID mismatch for doctor:', doctorId);
      return res.status(403).json({ error: 'Access denied' });
    }

    const { unread } = req.query;
    const query = { doctorId };
    if (unread === 'true') query.read = false;

    const items = await Notification.find(query).sort({ createdAt: -1 }).limit(200);
    
    return res.json({ success: true, notifications: items });
  } catch (err) {
    console.error('❌ Error fetching notifications:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Mark Notification as Read
// =====================
exports.markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await Notification.findById(id);
    if (!notif) return res.status(404).json({ error: 'Notification not found' });

    if (notif.doctorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    notif.read = true;
    await notif.save();
    return res.json({ success: true, notification: notif });
  } catch (err) {
    console.error('Error marking notification read:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

// =====================
// Update Doctor Profile
// =====================
exports.updateDoctorProfile = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const updateData = req.body;

    // Remove sensitive fields that shouldn't be updated via this endpoint
    delete updateData.password;
    delete updateData._id;
    delete updateData.__v;

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      doctorId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Remove password from response
    const { password, ...doctorWithoutPassword } = updatedDoctor.toObject();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      doctor: doctorWithoutPassword
    });

  } catch (error) {
    console.error('Update doctor profile error:', error);
    res.status(500).json({ error: 'Server error while updating profile' });
  }
};

// =====================
// Change Doctor Password
// =====================
exports.changeDoctorPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const doctorId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    // Find doctor
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, doctor.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await Doctor.findByIdAndUpdate(doctorId, { password: hashedNewPassword });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change doctor password error:', error);
    res.status(500).json({ error: 'Server error while changing password' });
  }
};

// =====================
// Update Doctor Settings
// =====================
exports.updateDoctorSettings = async (req, res) => {
  try {
    console.log('=== UPDATE DOCTOR SETTINGS ===');
    console.log('Request user:', req.user);
    console.log('Request body:', req.body);

    const doctorId = req.user.id;
    const { notifications, privacy, security } = req.body;

    console.log('Updating settings for doctor:', doctorId);
    console.log('New settings:', { notifications, privacy, security });

    // Update doctor settings in database
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      doctorId,
      { 
        $set: {
          settings: {
            notifications: notifications || {},
            privacy: privacy || {},
            security: security || {}
          }
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      console.log('Doctor not found for update:', doctorId);
      return res.status(404).json({ error: 'Doctor not found' });
    }

    console.log('Settings updated successfully:', updatedDoctor.settings);

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: updatedDoctor.settings
    });

  } catch (error) {
    console.error('Update doctor settings error:', error);
    res.status(500).json({ error: 'Server error while updating settings' });
  }
};

// =====================
// Get Doctor Settings
// =====================
exports.getDoctorSettings = async (req, res) => {
  try {
    console.log('=== GET DOCTOR SETTINGS ===');
    console.log('Request user:', req.user);
    console.log('Request headers:', req.headers);

    const doctorId = req.user.id;
    console.log('Doctor ID:', doctorId);

    const doctor = await Doctor.findById(doctorId).select('settings');
    console.log('Doctor found:', !!doctor);
    
    if (!doctor) {
      console.log('Doctor not found for ID:', doctorId);
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const defaultSettings = {
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        appointmentReminders: true,
        prescriptionUpdates: true,
        paymentNotifications: true,
        doctorUpdates: true
      },
      privacy: {
        dataSharing: false,
        analytics: true,
        marketingCommunications: false,
        profileVisibility: true,
        medicalDataSharing: false
      },
      security: {
        twoFactorAuth: false,
        loginNotifications: true,
        sessionTimeout: 30
      }
    };

    const settings = doctor.settings || defaultSettings;
    console.log('Returning settings:', settings);

    res.json({
      success: true,
      settings: settings
    });

  } catch (error) {
    console.error('Get doctor settings error:', error);
    res.status(500).json({ error: 'Server error while fetching settings' });
  }
};

// =====================
// Logout Session
// =====================
exports.logoutSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const doctorId = req.user.id;

    // In a real app, you would invalidate the session token
    // For now, we'll just return success
    console.log(`Doctor ${doctorId} logged out session ${sessionId}`);

    res.json({
      success: true,
      message: 'Session logged out successfully'
    });

  } catch (error) {
    console.error('Logout session error:', error);
    res.status(500).json({ error: 'Server error while logging out session' });
  }
};