import React, { useState, useEffect } from 'react';
import { Search, Eye, CheckCircle, XCircle, UserX, Award, Plus, Download, Mail, Phone, Star, Shield, Clock, Users, FileText } from 'lucide-react';
import DoctorRegistrationForm from './DoctorRegistrationForm';

// Real-time doctor data will be fetched from API

interface PendingDoctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: string;
  clinic_name: string;
  clinic_address: string;
  availability: string;
  fees: string;
  description: string;
  certificate: {
    file: string;
    fileName: string;
    fileSize: number;
    verificationStatus: string;
    verificationScore: number;
  };
  status: string;
  createdAt: string;
  profileCompleted: boolean;
}

interface RejectedDoctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: string;
  clinic_name: string;
  clinic_address: string;
  availability: string;
  fees: string;
  description: string;
  certificate: {
    file: string;
    fileName: string;
    fileSize: number;
    verificationStatus: string;
    verificationScore: number;
  };
  status: string;
  rejectionReason: string;
  rejectedAt: string;
  createdAt: string;
}

interface ApprovedDoctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: string;
  clinic_name: string;
  clinic_address: string;
  availability: string;
  fees: string;
  description: string;
  profile_image?: string;
  certificate: {
    file: string;
    fileName: string;
    fileSize: number;
    verificationStatus: string;
    verificationScore: number;
  };
  averageRating: number;
  totalRatings: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const DoctorsManagement: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [pendingDoctors, setPendingDoctors] = useState<PendingDoctor[]>([]);
  const [approvedDoctors, setApprovedDoctors] = useState<ApprovedDoctor[]>([]);
  const [rejectedDoctors, setRejectedDoctors] = useState<RejectedDoctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [rejectedLoading, setRejectedLoading] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);

  // Fetch data on component mount
  useEffect(() => {
    fetchPendingDoctors();
    fetchApprovedDoctors();
    fetchRejectedDoctors();
  }, []);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPendingDoctors();
      fetchApprovedDoctors();
      fetchRejectedDoctors();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchRejectedDoctors = async () => {
    try {
      setRejectedLoading(true);
      const token = localStorage.getItem('token');
      
      console.log('🔍 Fetching rejected doctors...');
      
      const response = await fetch('http://localhost:5000/api/doctors/rejected', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Fetched ${data.length} rejected doctors from rejecteddoctordatas database`);
        setRejectedDoctors(data || []);
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to fetch rejected doctors:', errorData.error);
        setRejectedDoctors([]);
      }
    } catch (error) {
      console.error('❌ Error fetching rejected doctors:', error);
      setRejectedDoctors([]);
    } finally {
      setRejectedLoading(false);
    }
  };

  const fetchApprovedDoctors = async () => {
    try {
      setDoctorsLoading(true);
      const token = localStorage.getItem('token');
      console.log('🔍 Fetching approved doctors from doctors database...');
      
      const response = await fetch('http://localhost:5000/api/doctors/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Fetched ${data.length} approved doctors from doctors database`);
        setApprovedDoctors(data || []);
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to fetch approved doctors:', errorData.error);
        setApprovedDoctors([]);
      }
    } catch (error) {
      console.error('❌ Error fetching approved doctors:', error);
      setApprovedDoctors([]);
    } finally {
      setDoctorsLoading(false);
    }
  };

  const fetchPendingDoctors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('🔍 Fetching pending doctors from pendingdoctordatas database...');
      
      // Try admin endpoint first (requires auth)
      let response = await fetch('http://localhost:5000/api/doctors/admin/pending', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      let data;
      if (response.ok) {
        data = await response.json();
        console.log(`✅ Fetched ${data.doctors?.length || 0} pending doctors from admin endpoint`);
        setPendingDoctors(data.doctors || []);
      } else {
        console.log('⚠️  Admin endpoint failed, trying public endpoint...');
        // Fallback to public endpoint
        response = await fetch('http://localhost:5000/api/doctors/pending', {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const publicData = await response.json();
          console.log(`✅ Fetched ${publicData.length || 0} pending doctors from public endpoint`);
          // Format the data to match admin endpoint structure
          const formattedData = Array.isArray(publicData) ? publicData.map(doctor => ({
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
          })) : [];
          setPendingDoctors(formattedData);
        } else {
          const errorData = await response.json();
          console.error('❌ Failed to fetch pending doctors from both endpoints:', errorData.error);
          setPendingDoctors([]);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching pending doctors:', error);
      setPendingDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  // Action button handlers
  const handleViewDoctor = (doctor: ApprovedDoctor) => {
    console.log('🔍 Opening doctor profile for:', doctor.name);
    console.log('📊 Doctor data:', doctor);
    
    const modalDoctor = {
      id: doctor._id,
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      clinic_name: doctor.clinic_name,
      clinic_address: doctor.clinic_address,
      availability: doctor.availability,
      fees: doctor.fees,
      description: doctor.description,
      profile_image: doctor.profile_image || '',
      certificate: doctor.certificate ? [{
        name: doctor.certificate.fileName || 'Medical Certificate',
        issuer: 'Medical Board',
        date: new Date(doctor.createdAt).toLocaleDateString()
      }] : [],
      age: 35,
      gender: 'Not specified',
      location: doctor.clinic_address || 'Address not provided',
      verified: doctor.certificate?.verificationStatus === 'verified',
      consultationFee: doctor.fees || 'Not specified',
      languages: ['English'],
      license: 'Not provided',
      joinDate: new Date(doctor.createdAt).toLocaleDateString(),
      patients: doctor.totalRatings || 0,
      rating: doctor.averageRating || 0,
      status: doctor.status || 'Approved'
    };
    
    console.log('📋 Modal doctor data:', modalDoctor);
    setSelectedDoctor(modalDoctor);
    setShowDoctorModal(true);
    console.log('✅ Modal opened successfully');
  };

  // Advanced calling function with platform detection
  const initiateCall = (phoneNumber: string, doctorName: string) => {
    console.log('📞 Initiating call to:', doctorName);
    console.log('📱 Phone number:', phoneNumber);
    
    // Clean phone number
    const cleanPhone = phoneNumber.replace(/[\s\-\(\)]/g, '');
    console.log('🧹 Cleaned phone:', cleanPhone);
    
    // Detect platform
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    console.log('📱 Platform detection:', { isMobile, isIOS, isAndroid });
    
    // Create tel: link
    const telLink = `tel:${cleanPhone}`;
    console.log('🔗 Tel link:', telLink);
    
    // Multiple calling strategies
    const callStrategies = [
      // Strategy 1: Direct window.open
      () => {
        console.log('🎯 Strategy 1: Direct window.open');
        window.open(telLink, '_self');
      },
      
      // Strategy 2: Create temporary link
      () => {
        console.log('🎯 Strategy 2: Temporary link');
        const tempLink = document.createElement('a');
        tempLink.href = telLink;
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
      },
      
      // Strategy 3: Location href
      () => {
        console.log('🎯 Strategy 3: Location href');
        window.location.href = telLink;
      },
      
      // Strategy 4: For iOS - use specific method
      () => {
        if (isIOS) {
          console.log('🎯 Strategy 4: iOS specific');
          const iframe = document.createElement('iframe');
          iframe.style.display = 'none';
          iframe.src = telLink;
          document.body.appendChild(iframe);
          setTimeout(() => document.body.removeChild(iframe), 1000);
        }
      }
    ];
    
    // Execute strategies with delays
    callStrategies.forEach((strategy, index) => {
      setTimeout(() => {
        try {
          strategy();
          console.log(`✅ Strategy ${index + 1} executed`);
        } catch (error) {
          console.log(`❌ Strategy ${index + 1} failed:`, error);
        }
      }, index * 100);
    });
    
    // Show user feedback
    setTimeout(() => {
      alert(`📞 Calling ${doctorName} at ${cleanPhone}...\n\nIf the call doesn't start automatically, please dial: ${cleanPhone}`);
    }, 50);
  };

  const handleCallDoctor = (doctor: ApprovedDoctor) => {
    console.log('📞 Calling doctor:', doctor.name);
    console.log('📱 Phone number:', doctor.phone);
    
    if (doctor.phone) {
      // Use advanced calling function
      initiateCall(doctor.phone, doctor.name);
    } else {
      console.log('❌ No phone number available');
      alert(`Phone number not available for ${doctor.name}`);
    }
  };

  const handleMessageDoctor = (doctor: ApprovedDoctor) => {
    console.log('📧 Messaging doctor:', doctor.name);
    console.log('📮 Email address:', doctor.email);
    
    if (doctor.email) {
      // Create comprehensive email with doctor details
      const subject = `Message from SuperAdmin - Healthcare Platform`;
      const body = `Hello Dr. ${doctor.name},

I hope this message finds you well. I am reaching out from the Healthcare Platform SuperAdmin team.

Doctor Details:
• Name: ${doctor.name}
• Specialization: ${doctor.specialization || 'Not specified'}
• Clinic: ${doctor.clinic_name || 'Not specified'}
• Phone: ${doctor.phone || 'Not specified'}

Please let me know if you have any questions or need assistance.

Best regards,
SuperAdmin Team
Healthcare Platform`;

      // Encode the email content properly
      const encodedSubject = encodeURIComponent(subject);
      const encodedBody = encodeURIComponent(body);
      
      // Create mailto link with proper encoding
      const emailLink = `mailto:${doctor.email}?subject=${encodedSubject}&body=${encodedBody}`;
      console.log('🔗 Email link:', emailLink);
      
      // Multiple methods to open email client
      try {
        // Method 1: Direct window.open
        window.open(emailLink, '_self');
        console.log('✅ Email client opened (Method 1)');
        
        // Method 2: Create temporary link
        setTimeout(() => {
          const tempLink = document.createElement('a');
          tempLink.href = emailLink;
          tempLink.style.display = 'none';
          document.body.appendChild(tempLink);
          tempLink.click();
          document.body.removeChild(tempLink);
          console.log('✅ Email client opened (Method 2)');
        }, 100);
        
        // Method 3: Use location.href as fallback
        setTimeout(() => {
          if (window.location.protocol !== 'mailto:') {
            window.location.href = emailLink;
            console.log('✅ Email client opened (Method 3)');
          }
        }, 200);
        
        // Show success message
        alert(`📧 Opening email client to send message to Dr. ${doctor.name}...`);
        
      } catch (error) {
        console.error('❌ Error opening email client:', error);
        // Fallback: Show email details for manual sending
        alert(`Please send email to Dr. ${doctor.name} at: ${doctor.email}`);
      }
    } else {
      console.log('❌ No email address available');
      alert(`Email not available for ${doctor.name}`);
    }
  };

  const handleApproveDoctor = async (doctor: PendingDoctor) => {
    const confirmed = window.confirm(`Are you sure you want to approve ${doctor.name}?`);
    if (!confirmed) return;

    try {
      setApproving(doctor._id);
      const token = localStorage.getItem('token');
      
      console.log('🔍 Approving doctor:', doctor.name, 'with ID:', doctor._id);
      console.log('🔑 Token being used:', token ? 'Token exists' : 'No token found');
      
      if (!token) {
        alert('❌ No authentication token found. Please login as SuperAdmin first.\n\nUse these credentials:\nEmail: superadmin@healthcare.com\nPassword: superadmin123');
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/doctors/approve/${doctor._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          approvedBy: 'superadmin_001'
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Doctor approved successfully:', result);
        alert(`Doctor ${doctor.name} has been approved successfully!`);
        // Refresh both lists
        fetchPendingDoctors();
        fetchApprovedDoctors();
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to approve doctor:', errorData);
        
        if (errorData.error === 'Token is not valid') {
          alert('❌ Authentication token is invalid or expired.\n\nPlease login again as SuperAdmin:\nEmail: superadmin@healthcare.com\nPassword: superadmin123');
          // Clear invalid token
          localStorage.removeItem('token');
        } else {
          alert(`Failed to approve doctor: ${errorData.error || 'Unknown error'}`);
        }
      }
    } catch (error) {
      console.error('❌ Error approving doctor:', error);
      alert('Error approving doctor. Please check the console for details.');
    } finally {
      setApproving(null);
    }
  };

  const handleRejectDoctor = async (doctor: PendingDoctor) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason || reason.trim() === '') {
      alert('Rejection reason is required.');
      return;
    }

    const confirmed = window.confirm(`Are you sure you want to reject ${doctor.name}?\nReason: ${reason}`);
    if (!confirmed) return;

    try {
      setApproving(doctor._id);
      const token = localStorage.getItem('token');
      
      console.log('🔍 Rejecting doctor:', doctor.name, 'with ID:', doctor._id, 'Reason:', reason);
      
      const response = await fetch(`http://localhost:5000/api/doctors/reject/${doctor._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rejectedBy: 'superadmin_001',
          rejectionReason: reason
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Doctor rejected successfully:', result);
        alert(`Doctor ${doctor.name} has been rejected successfully!`);
        // Refresh pending doctors list
        fetchPendingDoctors();
    } else {
        const errorData = await response.json();
        console.error('❌ Failed to reject doctor:', errorData);
        alert(`Failed to reject doctor: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error rejecting doctor:', error);
      alert('Error rejecting doctor. Please check the console for details.');
    } finally {
      setApproving(null);
    }
  };

  // Export CSV functionality
  const handleExportCSV = () => {
    try {
      console.log('📊 Starting CSV export...');
      
      // Combine all doctors data
      const allDoctors = [
        ...approvedDoctors.map(doctor => ({
          ...doctor,
          status: 'Approved',
          type: 'Approved'
        })),
        ...pendingDoctors.map(doctor => ({
          ...doctor,
          status: 'Pending',
          type: 'Pending'
        })),
        ...rejectedDoctors.map(doctor => ({
          ...doctor,
          status: 'Rejected',
          type: 'Rejected'
        }))
      ];

      if (allDoctors.length === 0) {
        alert('No doctors data available to export.');
        return;
      }

      // Define CSV headers
      const headers = [
        'ID',
        'Name',
        'Email',
        'Phone',
        'Specialization',
        'Qualification',
        'Experience',
        'Clinic Name',
        'Clinic Address',
        'Availability',
        'Fees',
        'Description',
        'Status',
        'Type',
        'Average Rating',
        'Total Ratings',
        'Certificate Status',
        'Certificate Score',
        'Created At',
        'Updated At'
      ];

      // Convert data to CSV format
      const csvContent = [
        headers.join(','),
        ...allDoctors.map(doctor => [
          doctor._id || '',
          `"${(doctor.name || '').replace(/"/g, '""')}"`,
          `"${(doctor.email || '').replace(/"/g, '""')}"`,
          `"${(doctor.phone || '').replace(/"/g, '""')}"`,
          `"${(doctor.specialization || '').replace(/"/g, '""')}"`,
          `"${(doctor.qualification || '').replace(/"/g, '""')}"`,
          `"${(doctor.experience || '').replace(/"/g, '""')}"`,
          `"${(doctor.clinic_name || '').replace(/"/g, '""')}"`,
          `"${(doctor.clinic_address || '').replace(/"/g, '""')}"`,
          `"${(doctor.availability || '').replace(/"/g, '""')}"`,
          `"${(doctor.fees || '').replace(/"/g, '""')}"`,
          `"${(doctor.description || '').replace(/"/g, '""')}"`,
          `"${(doctor.status || '').replace(/"/g, '""')}"`,
          `"${(doctor.type || '').replace(/"/g, '""')}"`,
          doctor.averageRating || '',
          doctor.totalRatings || '',
          `"${(doctor.certificate?.verificationStatus || '').replace(/"/g, '""')}"`,
          doctor.certificate?.verificationScore || '',
          `"${(doctor.createdAt || '').replace(/"/g, '""')}"`,
          `"${(doctor.updatedAt || '').replace(/"/g, '""')}"`
        ].join(','))
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `doctors_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      console.log(`✅ CSV exported successfully with ${allDoctors.length} doctors`);
      alert(`✅ CSV exported successfully!\n\nFile: doctors_export_${new Date().toISOString().split('T')[0]}.csv\nRecords: ${allDoctors.length}`);
      
    } catch (error) {
      console.error('❌ Error exporting CSV:', error);
      alert('❌ Error exporting CSV. Please check the console for details.');
    }
  };

  // Show Add Doctor Modal
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);

  // Get specializations from real data + all medical specializations
  const realSpecializations = [...new Set(approvedDoctors.map(d => d.specialization).filter(Boolean))];
  
  // Complete list of medical specializations
  const allMedicalSpecializations = [
    'Cardiology',
    'Neurology', 
    'Orthopedics',
    'Oncology',
    'Pediatrics',
    'Dermatology',
    'Gastroenterology',
    'Psychiatry',
    'Endocrinology',
    'Ophthalmology',
    'Pulmonology',
    'Nephrology',
    'Rheumatology',
    'Urology',
    'Gynecology',
    'Allergy & Immunology',
    'Hematology',
    'Infectious Disease',
    'Anesthesiology',
    'Radiology',
    'Physical Therapy',
    'Dentistry',
    'Podiatry',
    'Otolaryngology',
    'Geriatrics',
    'Neonatology',
    'Plastic Surgery',
    'Sports Medicine',
    'Pathology'
  ];
  
  // Combine real specializations with all medical specializations (remove duplicates)
  const specializations = [...new Set([...realSpecializations, ...allMedicalSpecializations])].sort();

  // Enhanced filtering and sorting for approved doctors
  const filteredDoctors = approvedDoctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.specialization && doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         doctor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.clinic_address && doctor.clinic_address.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Fix status filtering - handle different status values
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      const doctorStatus = doctor.status ? doctor.status.toLowerCase() : 'approved';
      if (statusFilter === 'approved') {
        matchesStatus = doctorStatus === 'approved';
      } else if (statusFilter === 'pending') {
        matchesStatus = doctorStatus === 'pending';
      } else if (statusFilter === 'rejected') {
        matchesStatus = doctorStatus === 'rejected';
      }
    }
    
    const matchesSpecialization = specializationFilter === 'all' || 
      (doctor.specialization && doctor.specialization.toLowerCase() === specializationFilter.toLowerCase());
    return matchesSearch && matchesStatus && matchesSpecialization;
  }).sort((a, b) => {
    // Sort by name alphabetically
    return a.name.localeCompare(b.name);
  });

  // Enhanced filtering for rejected doctors
  const filteredRejectedDoctors = rejectedDoctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.specialization && doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         doctor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.clinic_address && doctor.clinic_address.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesSpecialization = specializationFilter === 'all' || 
      (doctor.specialization && doctor.specialization.toLowerCase() === specializationFilter.toLowerCase());
    return matchesSearch && matchesSpecialization;
  }).sort((a, b) => {
    // Sort by rejection date (newest first)
    return new Date(b.rejectedAt).getTime() - new Date(a.rejectedAt).getTime();
  });

  // Enhanced filtering for pending doctors
  const filteredPendingDoctors = pendingDoctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.specialization && doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         doctor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (doctor.clinic_address && doctor.clinic_address.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSpecialization = specializationFilter === 'all' || 
      (doctor.specialization && doctor.specialization.toLowerCase() === specializationFilter.toLowerCase());
    return matchesSearch && matchesSpecialization;
  }).sort((a, b) => {
    // Sort by name alphabetically
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Doctors Management</h2>
          <p className="text-gray-600">Manage all registered doctors, their approvals, and profiles</p>
          {(loading || doctorsLoading) && (
            <div className="flex items-center mt-2 text-sm text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              {loading ? 'Fetching pending doctors...' : 'Fetching approved doctors...'}
            </div>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Total Doctors: {approvedDoctors.length} | Pending: {pendingDoctors.length} | Rejected: {rejectedDoctors.length} | Showing: {filteredDoctors.length + filteredPendingDoctors.length + filteredRejectedDoctors.length}
            {statusFilter !== 'all' && (
              <span className="ml-2 text-blue-600">
                (Filtered by: {statusFilter})
              </span>
            )}
          </div>
          <button
            onClick={() => {
              fetchPendingDoctors();
              fetchApprovedDoctors();
              fetchRejectedDoctors();
            }}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center"
            title="Refresh Data"
          >
            <Clock className="w-4 h-4 mr-2" />
            Refresh
          </button>
          <button 
            onClick={handleExportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
          <button 
            onClick={() => setShowAddDoctorModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Doctor
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Approved Doctors</p>
              <p className="text-lg font-semibold text-gray-900">
                {doctorsLoading ? '...' : approvedDoctors.length}
              </p>
              <p className="text-xs text-green-600">From doctors database</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Pending Approval</p>
              <p className="text-lg font-semibold text-gray-900">
                {loading ? '...' : pendingDoctors.length}
              </p>
              <p className="text-xs text-yellow-600">From pendingdoctordatas</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <UserX className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Rejected Doctors</p>
              <p className="text-lg font-semibold text-gray-900">
                {rejectedLoading ? '...' : rejectedDoctors.length}
              </p>
              <p className="text-xs text-red-600">From rejecteddoctordatas database</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <p className="text-lg font-semibold text-gray-900">
                {doctorsLoading ? '...' : approvedDoctors.reduce((sum, d) => sum + (d.totalRatings || 0), 0)}
              </p>
              <p className="text-xs text-blue-600">From doctors database</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, specialization, email, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  title="Clear search"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected Doctor</option>
              </select>
            </div>
          <div>
              <select
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Specializations</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSpecializationFilter('all');
              }}
              className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              title="Clear all filters"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Pending Doctors Section */}
      {filteredPendingDoctors.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-yellow-600" />
              Pending Doctor Approvals ({filteredPendingDoctors.length})
            </h3>
            <p className="text-sm text-gray-600 mt-1">Review and approve pending doctor registrations</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clinic</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Certificate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profile</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Loading pending doctors...
                    </td>
                  </tr>
                ) : filteredPendingDoctors.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      No pending doctors found matching your criteria.
                    </td>
                  </tr>
                ) : filteredPendingDoctors.map((doctor) => (
                  <tr key={doctor._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600">
                              {doctor.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                          <div className="text-sm text-gray-500">{doctor.email}</div>
                          <div className="text-sm text-gray-500">{doctor.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {doctor.specialization || 'Not specified'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {doctor.experience ? `${doctor.experience} years` : 'Not specified'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doctor.clinic_name || 'Not specified'}</div>
                      <div className="text-sm text-gray-500">{doctor.clinic_address || 'Not specified'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {doctor.certificate && doctor.certificate.file ? (
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center">
                            <FileText className="w-4 h-4 text-green-600 mr-1" />
                            <span className="text-sm text-green-600">Uploaded</span>
                            <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              doctor.certificate.verificationStatus === 'verified' 
                                ? 'bg-green-100 text-green-800'
                                : doctor.certificate.verificationStatus === 'rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {doctor.certificate.verificationStatus}
                            </span>
                          </div>
                          {doctor.certificate.fileName && (
                            <div className="text-xs text-gray-500 truncate max-w-32" title={doctor.certificate.fileName}>
                              📄 {doctor.certificate.fileName}
                            </div>
                          )}
                          {doctor.certificate.fileSize && (
                            <div className="text-xs text-gray-500">
                              📊 {(doctor.certificate.fileSize / 1024).toFixed(1)} KB
                            </div>
                          )}
                          <button
                            onClick={() => {
                              // Handle different path formats (Windows and Unix) and construct correct URL
                              let fileUrl;
                              
                              // Normalize the path - replace backslashes with forward slashes
                              const normalizedPath = doctor.certificate.file.replace(/\\/g, '/');
                              
                              if (normalizedPath.startsWith('/uploads/certificates/')) {
                                // If path already includes the full path, use it directly
                                fileUrl = `http://localhost:5000${normalizedPath}`;
                              } else if (normalizedPath.startsWith('uploads/certificates/')) {
                                // If path includes uploads/certificates/ but missing leading slash
                                fileUrl = `http://localhost:5000/${normalizedPath}`;
                              } else {
                                // If it's just the filename, add the full path
                                const filename = normalizedPath.split('/').pop();
                                fileUrl = `http://localhost:5000/uploads/certificates/${filename}`;
                              }
                              
                              console.log('🔍 Original path:', doctor.certificate.file);
                              console.log('🔍 Normalized path:', normalizedPath);
                              console.log('🔍 Final URL:', fileUrl);
                              window.open(fileUrl, '_blank');
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 underline"
                          >
                            👁️ View Certificate
                          </button>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        doctor.profileCompleted 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {doctor.profileCompleted ? 'Complete' : 'Incomplete'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedDoctor({
                              ...doctor,
                              status: 'Pending',
                              rating: 0,
                              patients: 0,
                              location: doctor.clinic_address,
                              joinDate: new Date(doctor.createdAt).toISOString().split('T')[0]
                            });
                            setShowDoctorModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleApproveDoctor(doctor)}
                          disabled={approving === doctor._id}
                          className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 disabled:opacity-50"
                          title="Approve Doctor"
                        >
                          {approving === doctor._id ? (
                            <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <CheckCircle className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleRejectDoctor(doctor)}
                          disabled={approving === doctor._id}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 disabled:opacity-50"
                          title="Reject Doctor"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Approved Doctors Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
            Approved Doctors ({filteredDoctors.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patients</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {doctorsLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    Loading doctors...
                  </td>
                </tr>
              ) : filteredDoctors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    No approved doctors found matching your criteria.
                  </td>
                </tr>
              ) : filteredDoctors.map((doctor) => (
                <tr key={doctor._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {doctor.name.split(' ').map((n: string) => n[0]).join('')}
                          </span>
                        </div>
                        {doctor.certificate?.verificationStatus === 'verified' && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                            <Shield className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                        <div className="text-sm text-gray-500">{doctor.email}</div>
                        <div className="text-xs text-gray-400">{doctor.clinic_address || 'Address not provided'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Award className="w-4 h-4 text-blue-500 mr-2" />
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {doctor.specialization || 'Not specified'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 text-gray-400 mr-1" />
                      {doctor.experience ? `${doctor.experience} years` : 'Not specified'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-900">{doctor.averageRating ? doctor.averageRating.toFixed(1) : 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 text-gray-400 mr-1" />
                      {doctor.totalRatings || 0}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {doctor.status || 'Approved'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleViewDoctor(doctor)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="View Doctor Profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMessageDoctor(doctor)}
                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                        title="Send Email"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCallDoctor(doctor)}
                        className="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50"
                        title="Call Doctor"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejected Doctors Section */}
      {statusFilter === 'rejected' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <UserX className="w-5 h-5 mr-2 text-red-600" />
              Rejected Doctors ({filteredRejectedDoctors.length})
            </h3>
            <p className="text-sm text-gray-600 mt-1">Doctors who have been rejected by SuperAdmin</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejection Reason</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejected Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rejectedLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600 mr-2"></div>
                        Loading rejected doctors...
                      </div>
                    </td>
                  </tr>
                ) : filteredRejectedDoctors.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      No rejected doctors found matching your criteria.
                    </td>
                  </tr>
                ) : filteredRejectedDoctors.map((doctor) => (
                  <tr key={doctor._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {doctor.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                          <div className="text-sm text-gray-500">{doctor.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doctor.specialization || 'Not specified'}</div>
                      <div className="text-sm text-gray-500">{doctor.qualification || 'Not specified'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doctor.phone}</div>
                      <div className="text-sm text-gray-500">{doctor.clinic_name || 'No clinic'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-red-600 font-medium">{doctor.rejectionReason}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(doctor.rejectedAt).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(doctor.rejectedAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedDoctor({
                              ...doctor,
                              status: 'Rejected',
                              rating: 0,
                              patients: 0,
                              location: doctor.clinic_address,
                              verified: false,
                              consultationFee: doctor.fees || 'Not specified',
                              joinDate: new Date(doctor.createdAt).toLocaleDateString(),
                              rejectionReason: doctor.rejectionReason,
                              rejectedAt: doctor.rejectedAt
                            });
                            setShowDoctorModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                          title="View Rejected Doctor Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Doctor Details Modal */}
      {showDoctorModal && selectedDoctor && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Doctor Profile</h3>
              <button
                onClick={() => {
                  setShowDoctorModal(false);
                  setSelectedDoctor(null);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Doctor Basic Info */}
              <div className="flex items-start space-x-4">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">
                    {selectedDoctor.name?.split(' ').map((n: string) => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-semibold text-gray-900">{selectedDoctor.name}</h4>
                  <p className="text-gray-600">{selectedDoctor.email}</p>
                  <p className="text-gray-600">{selectedDoctor.phone}</p>
                  <div className="mt-2">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {selectedDoctor.specialization || 'Not specified'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Doctor Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Professional Information</h5>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Qualification:</span> {selectedDoctor.qualification || 'Not specified'}</p>
                    <p><span className="font-medium">Experience:</span> {selectedDoctor.experience || 'Not specified'}</p>
                    <p><span className="font-medium">Clinic:</span> {selectedDoctor.clinic_name || 'Not specified'}</p>
                    <p><span className="font-medium">Address:</span> {selectedDoctor.clinic_address || 'Not specified'}</p>
                    <p><span className="font-medium">Fees:</span> {selectedDoctor.fees || 'Not specified'}</p>
                  </div>
                </div>
                
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Additional Information</h5>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Availability:</span> {selectedDoctor.availability || 'Not specified'}</p>
                    <p><span className="font-medium">Status:</span> 
                      <span className="ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        {selectedDoctor.status || 'Approved'}
                      </span>
                    </p>
                    <p><span className="font-medium">Join Date:</span> {selectedDoctor.joinDate || 'Not specified'}</p>
                    <p><span className="font-medium">Rating:</span> {selectedDoctor.rating || 'N/A'}</p>
                    <p><span className="font-medium">Patients:</span> {selectedDoctor.patients || '0'}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedDoctor.description && (
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Description</h5>
                  <p className="text-sm text-gray-600">{selectedDoctor.description}</p>
                </div>
              )}

              {/* Certificates */}
              {selectedDoctor.certificate && selectedDoctor.certificate.length > 0 && (
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Certificates</h5>
                  <div className="space-y-2">
                    {selectedDoctor.certificate.map((cert: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{cert.name}</p>
                          <p className="text-xs text-gray-500">{cert.issuer} - {cert.date}</p>
                        </div>
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Verified
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => {
                    if (selectedDoctor.email) {
                      const subject = `Message from SuperAdmin - Healthcare Platform`;
                      const body = `Hello Dr. ${selectedDoctor.name},

I hope this message finds you well. I am reaching out from the Healthcare Platform SuperAdmin team.

Doctor Details:
• Name: ${selectedDoctor.name}
• Specialization: ${selectedDoctor.specialization || 'Not specified'}
• Clinic: ${selectedDoctor.clinic_name || 'Not specified'}
• Phone: ${selectedDoctor.phone || 'Not specified'}

Please let me know if you have any questions or need assistance.

Best regards,
SuperAdmin Team
Healthcare Platform`;

                      const encodedSubject = encodeURIComponent(subject);
                      const encodedBody = encodeURIComponent(body);
                      const emailLink = `mailto:${selectedDoctor.email}?subject=${encodedSubject}&body=${encodedBody}`;
                      
                      try {
                        window.open(emailLink, '_self');
                        setTimeout(() => {
                          const tempLink = document.createElement('a');
                          tempLink.href = emailLink;
                          tempLink.style.display = 'none';
                          document.body.appendChild(tempLink);
                          tempLink.click();
                          document.body.removeChild(tempLink);
                        }, 100);
                        alert(`📧 Opening email client to send message to Dr. ${selectedDoctor.name}...`);
                      } catch (error) {
                        alert(`Please send email to Dr. ${selectedDoctor.name} at: ${selectedDoctor.email}`);
                      }
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email
                </button>
                <button
                  onClick={() => {
                    if (selectedDoctor.phone) {
                      initiateCall(selectedDoctor.phone, selectedDoctor.name);
                    }
                  }}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call Doctor
                </button>
                <button
                  onClick={() => {
                    setShowDoctorModal(false);
                    setSelectedDoctor(null);
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Doctor Modal */}
      <DoctorRegistrationForm
        isOpen={showAddDoctorModal}
        onClose={() => setShowAddDoctorModal(false)}
        onDoctorAdded={() => {
          // Refresh all doctor lists when a new doctor is added
          fetchPendingDoctors();
          fetchApprovedDoctors();
          fetchRejectedDoctors();
        }}
      />

    </div>
  );
};

export default DoctorsManagement;