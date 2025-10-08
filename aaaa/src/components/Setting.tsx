import React, { useState, useEffect } from 'react';
import { Camera, User, Mail, Phone, BookOpen, Award, Clock, MapPin, DollarSign, FileText, Upload, CheckCircle, XCircle, AlertCircle, Brain } from 'lucide-react';

interface DoctorData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization?: string;
  qualification?: string;
  experience?: string;
  clinic_name?: string;
  clinic_address?: string;
  availability?: string;
  fees?: string;
  profile_image?: string;
  certificate?: {
    file: string;
    fileName: string;
    fileSize: number;
    uploadedAt: string;
    verificationStatus: 'pending' | 'verified' | 'rejected' | 'not_uploaded';
    verificationScore: number;
    verificationMethod: string;
    verificationNotes: string;
    verifiedBy: string;
    verifiedAt: string;
  };
}

const Settings: React.FC = () => {
  const [doctor, setDoctor] = useState<DoctorData>({
    _id: '',
    name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    clinic_name: '',
    clinic_address: '',
    availability: '',
    fees: '',
    profile_image: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [uploadingCertificate, setUploadingCertificate] = useState(false);
  const [mlVerificationResult, setMlVerificationResult] = useState<any>(null);

  useEffect(() => {
    const storedDoctor = JSON.parse(localStorage.getItem("doctorData") || "{}");
    console.log('Stored doctor data:', storedDoctor);
    
    if (storedDoctor && storedDoctor.id) {
      fetchDoctorProfile(storedDoctor.id);
    } else {
      setIsFetching(false);
      console.error('No doctor ID found in localStorage');
    }
  }, []);

  const fetchDoctorProfile = async (doctorId: string) => {
    try {
      const token = localStorage.getItem("token");
      console.log('Fetching profile for doctor ID:', doctorId);
      console.log('Using token:', token?.substring(0, 20) + '...');
      
      const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Fetch response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched doctor data:', data);
        setDoctor(data);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch doctor profile:', errorData);
        alert(`Error: ${errorData.error || 'Failed to fetch profile'}`);
      }
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
      alert('Network error: Unable to fetch profile');
    } finally {
      setIsFetching(false);
    }
  };

  const handleSave = async () => {
    if (!doctor._id) {
      alert('Doctor ID not found. Please login again.');
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      console.log('Updating profile for doctor ID:', doctor._id);
      
      const updateData = {
        specialization: doctor.specialization || '',
        qualification: doctor.qualification || '',
        experience: doctor.experience || '',
        clinic_name: doctor.clinic_name || '',
        clinic_address: doctor.clinic_address || '',
        availability: doctor.availability || '',
        fees: doctor.fees || '',
        profile_image: doctor.profile_image || ''
      };

      console.log('Sending update data:', updateData);

      const response = await fetch(`http://localhost:5000/api/doctors/${doctor._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      console.log('Update response status:', response.status);
      const responseData = await response.json();
      console.log('Update response data:', responseData);

      if (response.ok) {
        setDoctor(responseData);
        setIsEditing(false);
        alert('Profile updated successfully!');
        
        // Update localStorage with new data
        const updatedDoctorData = {
          id: responseData._id,
          name: responseData.name,
          email: responseData.email,
          phone: responseData.phone,
          specialization: responseData.specialization,
          qualification: responseData.qualification,
          experience: responseData.experience,
          clinic_name: responseData.clinic_name,
          clinic_address: responseData.clinic_address,
          availability: responseData.availability,
          fees: responseData.fees,
          profile_image: responseData.profile_image
        };
        localStorage.setItem("doctorData", JSON.stringify(updatedDoctorData));
        console.log('Updated localStorage:', updatedDoctorData);
      } else {
        console.error('Failed to update profile:', responseData);
        alert(`Failed to update profile: ${responseData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Network error: Unable to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof DoctorData, value: string) => {
    setDoctor(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size too large. Please select an image under 5MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = () => {
        setDoctor(prev => ({ ...prev, profile_image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCertificateUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type (only PDF)
    if (file.type !== 'application/pdf') {
      alert('Please upload only PDF files for certificates.');
      return;
    }

    // Check file size (limit to 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size too large. Please select a PDF under 10MB.');
      return;
    }

    setUploadingCertificate(true);
    setMlVerificationResult(null);

    try {
      const formData = new FormData();
      formData.append('certificate', file);
      formData.append('doctorId', doctor._id);

      const token = localStorage.getItem("token");
      console.log('🤖 Starting ML-based certificate verification...');
      console.log('📄 File details:', {
        name: file.name,
        size: file.size,
        type: file.type,
        doctorId: doctor._id
      });
      
      // Check if backend is running
      const healthCheck = await fetch('http://localhost:5000/api/doctors/all');
      if (!healthCheck.ok) {
        throw new Error('Backend server is not running. Please start the server.');
      }
      
      const response = await fetch('http://localhost:5000/api/doctors/upload-certificate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response headers:', response.headers);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ ML Verification completed:', result);
        
        // Update doctor data with certificate info
        setDoctor(prev => ({
          ...prev,
          certificate: {
            file: result.certificate.file,
            fileName: result.certificate.fileName,
            fileSize: result.certificate.fileSize,
            uploadedAt: result.certificate.uploadedAt,
            verificationStatus: result.certificate.verificationStatus,
            verificationScore: result.certificate.verificationScore,
            verificationMethod: result.certificate.verificationMethod,
            verificationNotes: result.certificate.verificationNotes,
            verifiedBy: result.certificate.verifiedBy,
            verifiedAt: result.certificate.verifiedAt
          }
        }));

        // Store ML verification result
        setMlVerificationResult(result.mlVerification);

        // Show success message with ML results
        const confidenceScore = Math.round(result.mlVerification.confidenceScore * 100);
        const status = result.mlVerification.isAuthentic ? 'VERIFIED' : 'REJECTED';
        
        alert(`🤖 ML Certificate Verification Complete!\n\nStatus: ${status}\nConfidence: ${confidenceScore}%\nMethod: ${result.mlVerification.verificationMethod}\n\n${result.message}`);
        
      } else {
        let errorMessage = 'Unknown error occurred';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
          console.error('❌ Server error:', errorData);
        } catch (parseError) {
          console.error('❌ Failed to parse error response:', parseError);
          errorMessage = `Server returned status ${response.status}`;
        }
        
        alert(`❌ Upload Failed!\n\nError: ${errorMessage}\n\nPlease try again or contact support.`);
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      if (errorMessage.includes('Backend server is not running')) {
        alert('❌ Server Error!\n\nBackend server is not running.\n\nPlease:\n1. Start the backend server\n2. Refresh this page\n3. Try uploading again');
      } else if (errorMessage.includes('Failed to fetch')) {
        alert('❌ Connection Error!\n\nCannot connect to the server.\n\nPlease:\n1. Check if backend is running on port 5000\n2. Check your internet connection\n3. Try again');
      } else {
        alert(`❌ Upload Error!\n\n${errorMessage}\n\nPlease try again or contact support.`);
      }
    } finally {
      setUploadingCertificate(false);
    }
  };

  const getVerificationStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-400" />;
    }
  };

  const getVerificationStatusText = (status: string) => {
    switch (status) {
      case 'verified':
        return 'Verified by ML';
      case 'rejected':
        return 'Rejected by ML';
      case 'pending':
        return 'Pending Verification';
      default:
        return 'Not Uploaded';
    }
  };

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (isFetching) {
    return (
      <div className="bg-white rounded-xl shadow-lg overflow-hidden p-8">
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Profile Settings</h2>
            <p className="text-blue-100 mt-1">Manage your professional information</p>
          </div>
          <div className="flex space-x-3">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 relative"
                >
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                  <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                    Save
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Image Section */}
          <div className="lg:col-span-1">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-32 h-32 rounded-full border-4 border-gray-200 overflow-hidden bg-gray-100">
                  {doctor.profile_image ? (
                    <img 
                      src={doctor.profile_image} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                    <Camera className="w-4 h-4 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-bold text-gray-900">{doctor.name}</h3>
                <p className="text-gray-500">{doctor.specialization || 'Medical Professional'}</p>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="inline w-4 h-4 mr-1" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={doctor.name}
                    disabled={true} // Name cannot be edited
                    className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">Name cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="inline w-4 h-4 mr-1" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={doctor.email}
                    disabled={true} // Email cannot be edited
                    className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="inline w-4 h-4 mr-1" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={doctor.phone}
                    disabled={true} // Phone cannot be edited
                    className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">Phone cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <BookOpen className="inline w-4 h-4 mr-1" />
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={doctor.specialization || ''}
                    onChange={(e) => handleInputChange('specialization', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., Cardiologist, Dermatologist"
                  />
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Award className="inline w-4 h-4 mr-1" />
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={doctor.qualification || ''}
                    onChange={(e) => handleInputChange('qualification', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., MBBS, MD"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="inline w-4 h-4 mr-1" />
                    Experience
                  </label>
                  <input
                    type="text"
                    value={doctor.experience || ''}
                    onChange={(e) => handleInputChange('experience', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., 5 years"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    Consultation Fees
                  </label>
                  <input
                    type="text"
                    value={doctor.fees || ''}
                    onChange={(e) => handleInputChange('fees', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., ₹500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="inline w-4 h-4 mr-1" />
                    Availability
                  </label>
                  <input
                    type="text"
                    value={doctor.availability || ''}
                    onChange={(e) => handleInputChange('availability', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., Mon-Fri 9AM-5PM"
                  />
                </div>
              </div>
            </div>

            {/* Clinic Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Clinic Information</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    Clinic Name
                  </label>
                  <input
                    type="text"
                    value={doctor.clinic_name || ''}
                    onChange={(e) => handleInputChange('clinic_name', e.target.value)}
                    disabled={!isEditing}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="e.g., City Medical Center"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    Clinic Address
                  </label>
                  <textarea
                    value={doctor.clinic_address || ''}
                    onChange={(e) => handleInputChange('clinic_address', e.target.value)}
                    disabled={!isEditing}
                    rows={3}
                    className={`w-full p-3 border border-gray-300 rounded-lg ${
                      isEditing ? 'focus:ring-2 focus:ring-blue-500 focus:border-blue-500' : 'bg-gray-50'
                    }`}
                    placeholder="Enter complete clinic address"
                  />
                </div>
              </div>
            </div>

            {/* ML Certificate Verification Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-blue-600" />
                AI Certificate Verification
              </h4>
              <div className="space-y-4">
                {/* Current Certificate Status */}
                {doctor.certificate && doctor.certificate.verificationStatus !== 'not_uploaded' && (
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getVerificationStatusIcon(doctor.certificate.verificationStatus)}
                        <span className="font-medium text-gray-900">Certificate Status</span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getVerificationStatusColor(doctor.certificate.verificationStatus)}`}>
                        {getVerificationStatusText(doctor.certificate.verificationStatus)}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>File:</strong> {doctor.certificate.fileName}</p>
                      <p><strong>Size:</strong> {(doctor.certificate.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                      <p><strong>Uploaded:</strong> {new Date(doctor.certificate.uploadedAt).toLocaleDateString()}</p>
                      <p><strong>ML Confidence:</strong> {Math.round(doctor.certificate.verificationScore * 100)}%</p>
                      <p><strong>Method:</strong> {doctor.certificate.verificationMethod.toUpperCase()}</p>
                      
                      {doctor.certificate.verificationNotes && (
                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                          <p><strong>AI Analysis:</strong> {doctor.certificate.verificationNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ML Verification Result Display */}
                {mlVerificationResult && (
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                    <h5 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <Brain className="w-4 h-4 mr-2 text-blue-600" />
                      ML Verification Report
                    </h5>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p><strong>Status:</strong> {mlVerificationResult.isAuthentic ? '✅ VERIFIED' : '❌ REJECTED'}</p>
                        <p><strong>Confidence:</strong> {Math.round(mlVerificationResult.confidenceScore * 100)}%</p>
                      </div>
                      <div>
                        <p><strong>Method:</strong> {mlVerificationResult.verificationMethod}</p>
                        <p><strong>Threshold:</strong> {Math.round(mlVerificationResult.report.threshold * 100)}%</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Upload Certificate */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <Brain className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                  <h5 className="text-lg font-medium text-gray-900 mb-2">Upload Medical Certificate</h5>
                  <p className="text-gray-600 mb-4">
                    Upload your medical degree certificate for AI-powered verification
                  </p>
                  
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <p>• Only PDF files are accepted</p>
                    <p>• Maximum file size: 10MB</p>
                    <p>• AI will analyze and verify authenticity in real-time</p>
                    <p>• Verification includes text patterns, document structure, and authenticity indicators</p>
                  </div>

                  <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 mr-2" />
                    {uploadingCertificate ? 'AI Analyzing...' : 'Choose PDF File'}
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleCertificateUpload}
                      disabled={uploadingCertificate}
                      className="hidden"
                    />
                  </label>
                  
                  {uploadingCertificate && (
                    <div className="mt-4">
                      <div className="flex items-center justify-center space-x-2">
                        <Brain className="w-5 h-5 text-blue-600 animate-pulse" />
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">AI is analyzing your certificate...</p>
                      <p className="text-xs text-gray-500">This may take a few seconds</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;