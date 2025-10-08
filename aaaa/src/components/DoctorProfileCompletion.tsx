import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface PendingDoctorData {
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
    uploadedAt: Date;
    verificationStatus: string;
  };
  status?: string;
  rejectionReason?: string;
  rejectedAt?: Date;
}

const DoctorProfileCompletion: React.FC = () => {
  const navigate = useNavigate();
  const [doctorData, setDoctorData] = useState<PendingDoctorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [profileSubmitted, setProfileSubmitted] = useState(false);

  // Form data state
  const [formData, setFormData] = useState({
    specialization: '',
    qualification: '',
    experience: '',
    clinic_name: '',
    clinic_address: '',
    availability: '',
    fees: '',
    description: ''
  });

  useEffect(() => {
    fetchPendingDoctorData();
  }, []);

  const fetchPendingDoctorData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const pendingDoctorData = localStorage.getItem('pendingDoctorData');
      
      if (!token || !pendingDoctorData) {
        alert('Please login first');
        navigate('/');
        return;
      }

      const doctorInfo = JSON.parse(pendingDoctorData);
      
      // First check if doctor has been approved and moved to main doctors collection
      const approvedResponse = await fetch('http://localhost:5000/api/doctors/all');
      if (approvedResponse.ok) {
        const approvedDoctors = await approvedResponse.json();
        const approvedDoctor = approvedDoctors.find((doc: any) => doc.email === doctorInfo.email);
        
        if (approvedDoctor) {
          // Doctor has been approved! Show approved status and redirect to dashboard
          setDoctorData({
            ...approvedDoctor,
            status: 'approved'
          });
          setProfileSubmitted(true);
          
          // Show success message and redirect after 3 seconds
          setTimeout(() => {
            alert('Congratulations! Your profile has been approved. You will be redirected to your dashboard to login again.');
            localStorage.removeItem('pendingDoctorData');
            localStorage.removeItem('token');
            localStorage.removeItem('doctorEmail');
            navigate('/');
          }, 1000);
          
          setLoading(false);
          return;
        }
      }
      
      // Check if doctor has been rejected and moved to rejected doctors collection
      const rejectedResponse = await fetch('http://localhost:5000/api/doctors/rejected');
      if (rejectedResponse.ok) {
        const rejectedDoctors = await rejectedResponse.json();
        const rejectedDoctor = rejectedDoctors.find((doc: any) => doc.email === doctorInfo.email);
        
        if (rejectedDoctor) {
          // Doctor has been rejected! Show rejected status
          setDoctorData({
            ...rejectedDoctor,
            status: 'rejected'
          });
          setProfileSubmitted(true);
          setLoading(false);
          return;
        }
      }
      
      // If not approved or rejected, check pending doctors
      const response = await fetch('http://localhost:5000/api/doctors/pending');
      if (response.ok) {
        const pendingDoctors = await response.json();
        const currentDoctor = pendingDoctors.find((doc: any) => doc.email === doctorInfo.email);
        
        if (currentDoctor) {
          setDoctorData(currentDoctor);
          
          // Check if profile is already complete
          const isProfileComplete = currentDoctor.specialization && currentDoctor.qualification && 
                                   currentDoctor.experience && currentDoctor.clinic_name && currentDoctor.clinic_address;
          
          if (isProfileComplete) {
            setProfileSubmitted(true);
          } else {
            // Pre-fill form with existing data
            setFormData({
              specialization: currentDoctor.specialization || '',
              qualification: currentDoctor.qualification || '',
              experience: currentDoctor.experience || '',
              clinic_name: currentDoctor.clinic_name || '',
              clinic_address: currentDoctor.clinic_address || '',
              availability: currentDoctor.availability || '',
              fees: currentDoctor.fees || '',
              description: currentDoctor.description || ''
            });
          }
        } else {
          alert('Doctor data not found in pending list. Please contact support.');
          navigate('/');
        }
      } else {
        alert('Failed to fetch doctor data');
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching doctor data:', error);
      alert('Error fetching doctor data');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCertificateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please select a PDF file for the certificate');
        return;
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert('File size must be less than 10MB');
        return;
      }
      setCertificateFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!doctorData) {
      alert('Doctor data not found');
      return;
    }

    setSubmitting(true);

    try {
      // First upload certificate if selected
      let certificateData = null;
      if (certificateFile) {
        const formDataForUpload = new FormData();
        formDataForUpload.append('certificate', certificateFile);
        formDataForUpload.append('doctorId', doctorData._id);

        const uploadResponse = await fetch('http://localhost:5000/api/doctors/upload-certificate', {
          method: 'POST',
          body: formDataForUpload
        });

        if (uploadResponse.ok) {
          certificateData = await uploadResponse.json();
        } else {
          const errorData = await uploadResponse.json();
          alert(`Certificate upload failed: ${errorData.error}`);
          return;
        }
      }

      // Update pending doctor data
      const updateData = {
        ...formData,
        certificate: certificateData ? certificateData.certificate : doctorData.certificate
      };

      const updateResponse = await fetch(`http://localhost:5000/api/doctors/update-pending/${doctorData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      });

      if (updateResponse.ok) {
        await updateResponse.json();
        
        // Show pending message instead of redirecting
        setProfileSubmitted(true);
      } else {
        const errorData = await updateResponse.json();
        alert(`Update failed: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-center">Loading doctor data...</p>
        </div>
      </div>
    );
  }

  // Show pending message if profile has been submitted
  if (profileSubmitted && doctorData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          {/* Success Icon */}
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          {/* Main Message */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {doctorData.status === 'approved' ? 'Profile Approved! 🎉' : 
             doctorData.status === 'rejected' ? 'Profile Rejected ❌' :
             'Profile Submitted Successfully!'}
          </h1>
          
          <p className="text-gray-600 mb-6">
            {doctorData.status === 'approved' 
              ? 'Congratulations! Your professional details have been reviewed and approved. You are now a verified doctor on our platform. Please login again to access your dashboard.'
              : doctorData.status === 'rejected'
              ? 'Unfortunately, your application has been rejected. Please review the reason below and contact support if you have any questions.'
              : 'Your professional details have been submitted and are now under review by our admin team.'
            }
          </p>

          {/* Status Badge */}
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mb-6 ${
            doctorData.status === 'approved' 
              ? 'bg-green-100 text-green-800' 
              : doctorData.status === 'rejected'
              ? 'bg-red-100 text-red-800'
              : 'bg-orange-100 text-orange-800'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              doctorData.status === 'approved' 
                ? 'bg-green-500' 
                : doctorData.status === 'rejected'
                ? 'bg-red-500'
                : 'bg-orange-500 animate-pulse'
            }`}></div>
            Status: {doctorData.status === 'approved' ? 'Approved ✅' : 
                    doctorData.status === 'rejected' ? 'Rejected ❌' : 
                    'Pending Approval'}
          </div>

          {/* Doctor Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-gray-900 mb-2">Submitted Details:</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Name:</span> {doctorData.name}</p>
              <p><span className="font-medium">Email:</span> {doctorData.email}</p>
              <p><span className="font-medium">Phone:</span> {doctorData.phone}</p>
              {doctorData.specialization && (
                <p><span className="font-medium">Specialization:</span> {doctorData.specialization}</p>
              )}
              {doctorData.status === 'rejected' && doctorData.rejectionReason && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="font-medium text-red-800 mb-1">Rejection Reason:</p>
                  <p className="text-red-700 text-sm">{doctorData.rejectionReason}</p>
                </div>
              )}
            </div>
          </div>

          {/* Information */}
          <div className={`rounded-lg p-4 mb-6 ${
            doctorData.status === 'approved' 
              ? 'bg-green-50' 
              : doctorData.status === 'rejected'
              ? 'bg-red-50'
              : 'bg-blue-50'
          }`}>
            <div className="flex items-start">
              <svg className={`w-5 h-5 mt-0.5 mr-2 flex-shrink-0 ${
                doctorData.status === 'approved' 
                  ? 'text-green-600' 
                  : doctorData.status === 'rejected'
                  ? 'text-red-600'
                  : 'text-blue-600'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className={`text-sm ${
                doctorData.status === 'approved' 
                  ? 'text-green-800' 
                  : doctorData.status === 'rejected'
                  ? 'text-red-800'
                  : 'text-blue-800'
              }`}>
                <p className="font-medium mb-1">
                  {doctorData.status === 'approved' ? 'What\'s next?' : 
                   doctorData.status === 'rejected' ? 'What can you do?' :
                   'What happens next?'}
                </p>
                <p>
                  {doctorData.status === 'approved' 
                    ? 'Your profile is now active and approved! Please login again with your credentials to access your personal dashboard where you can manage appointments, patients, and other features.'
                    : doctorData.status === 'rejected'
                    ? 'You can reapply with updated information or contact our support team for clarification. Please ensure all required documents and information are complete and accurate.'
                    : 'Our admin team will review your credentials and medical certificates. You will receive an email notification once your application is approved or if additional information is required.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3">
            {doctorData.status === 'rejected' ? (
              <>
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('doctorEmail');
                    localStorage.removeItem('pendingDoctorData');
                    navigate('/register-doctor');
                  }}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Reapply with Updated Information
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('doctorEmail');
                    localStorage.removeItem('pendingDoctorData');
                    navigate('/');
                  }}
                  className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Go to Homepage
                </button>
              </>
            ) : doctorData.status === 'approved' ? (
              <button
                onClick={() => {
                  alert('Please login again with your doctor credentials to access your dashboard.');
                  localStorage.removeItem('token');
                  localStorage.removeItem('doctorEmail');
                  localStorage.removeItem('pendingDoctorData');
                  navigate('/');
                }}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Login Again for Dashboard Access
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('doctorEmail');
                    localStorage.removeItem('pendingDoctorData');
                    navigate('/');
                  }}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Go to Homepage
                </button>
                
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('doctorEmail');
                    localStorage.removeItem('pendingDoctorData');
                    navigate('/login');
                  }}
                  className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Login Again
                </button>
              </>
            )}
          </div>

          {/* Contact Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Have questions? Contact our support team at{' '}
              <a href="mailto:support@medapp.com" className="text-blue-600 hover:underline">
                support@medapp.com
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!doctorData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Doctor Data Not Found</h2>
          <p className="text-gray-600 mb-6">Please contact support if you believe this is an error.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
              <p className="text-gray-600">Fill in your professional details to complete your registration</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Status</p>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                Pending Approval
              </span>
            </div>
          </div>
        </div>

        {/* Basic Info Display */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={doctorData.name}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={doctorData.email}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={doctorData.phone}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
          </div>
        </div>

        {/* Professional Details Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Professional Details</h2>
          
          <div className="space-y-6">
            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specialization *</label>
              <select
                name="specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Specialization</option>
                <option value="General Practice">General Practice</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Dermatology">Dermatology</option>
                <option value="Neurology">Neurology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Psychiatry">Psychiatry</option>
                <option value="Gynecology">Gynecology</option>
                <option value="Oncology">Oncology</option>
                <option value="Radiology">Radiology</option>
                <option value="Anesthesiology">Anesthesiology</option>
                <option value="Emergency Medicine">Emergency Medicine</option>
                <option value="Internal Medicine">Internal Medicine</option>
                <option value="Surgery">Surgery</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Qualification */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Qualification *</label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleInputChange}
                required
                placeholder="e.g., MBBS, MD, MS, etc."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience *</label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                required
                min="0"
                max="50"
                placeholder="Years of experience"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Clinic Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Clinic/Hospital Name *</label>
              <input
                type="text"
                name="clinic_name"
                value={formData.clinic_name}
                onChange={handleInputChange}
                required
                placeholder="Your clinic or hospital name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Clinic Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Clinic Address *</label>
              <textarea
                name="clinic_address"
                value={formData.clinic_address}
                onChange={handleInputChange}
                required
                rows={3}
                placeholder="Complete address of your clinic"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Availability */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Availability *</label>
              <input
                type="text"
                name="availability"
                value={formData.availability}
                onChange={handleInputChange}
                required
                placeholder="e.g., Monday-Friday 9AM-5PM"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Consultation Fees */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Consultation Fees (₹) *</label>
              <input
                type="number"
                name="fees"
                value={formData.fees}
                onChange={handleInputChange}
                required
                min="0"
                placeholder="Consultation fee in rupees"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Professional Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                maxLength={2000}
                placeholder="Brief description of your practice, expertise, and approach to patient care"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-sm text-gray-500 mt-1">{formData.description.length}/2000 characters</p>
            </div>

            {/* Certificate Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Medical Certificate (PDF)</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleCertificateChange}
                  className="hidden"
                  id="certificate-upload"
                />
                <label
                  htmlFor="certificate-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-gray-600 mb-2">
                    {certificateFile ? certificateFile.name : 'Click to upload certificate (PDF only)'}
                  </p>
                  <p className="text-sm text-gray-500">Maximum file size: 10MB</p>
                </label>
              </div>
              {previewUrl && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 text-sm">
                    <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Certificate selected: {certificateFile?.name}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 mt-8">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                'Update Profile'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorProfileCompletion;