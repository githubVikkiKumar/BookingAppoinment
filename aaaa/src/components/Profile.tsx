import React, { useState, useEffect } from 'react';
import { Camera, User, Mail, Phone, BookOpen, Award, Clock, MapPin, DollarSign, Edit3, Save, X, Upload } from 'lucide-react';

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
}

const Profile: React.FC = () => {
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
      
      const response = await fetch(`http://localhost:5000/api/doctors/${doctorId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Fetched doctor data:', data);
        setDoctor(data);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch doctor profile:', errorData);
      }
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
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

      const responseData = await response.json();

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
      } else {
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

  if (isFetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center space-x-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600 font-medium">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Doctor Profile</h1>
          <p className="text-gray-600">Manage your professional information</p>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Cover Section */}
          <div className="relative h-48 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute top-6 right-6">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full hover:bg-white/30 transition-all duration-300 flex items-center space-x-2 font-medium"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <div className="flex space-x-3">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-500/20 backdrop-blur-md text-white px-4 py-2 rounded-full hover:bg-gray-500/30 transition-all duration-300 flex items-center space-x-2"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="bg-green-500/20 backdrop-blur-md text-white px-4 py-2 rounded-full hover:bg-green-500/30 transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 relative"
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>{isLoading ? 'Saving...' : 'Save'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Profile Image Section */}
          <div className="relative px-8 pb-8">
            <div className="relative -mt-20 mb-6">
              <div className="w-32 h-32 mx-auto relative">
                <div className="w-full h-full rounded-full border-4 border-white bg-gray-100 overflow-hidden shadow-xl">
                  {doctor.profile_image ? (
                    <img 
                      src={doctor.profile_image} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-indigo-600">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-2 right-2 bg-blue-600 p-3 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-lg group">
                    <Camera className="w-4 h-4 text-white" />
                    <div className="absolute bottom-full right-0 mb-2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Upload Photo
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              
              <div className="text-center mt-4">
                <h2 className="text-3xl font-bold text-gray-800">{doctor.name}</h2>
                <p className="text-lg text-blue-600 font-medium mt-1">
                  {doctor.specialization || 'Medical Professional'}
                </p>
                <div className="flex justify-center items-center mt-2 space-x-4">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">{doctor.email}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">{doctor.phone}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {/* Professional Information */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <span>Professional Details</span>
                </h3>
                
                <div className="space-y-4">
                  {/* Specialization */}
                  <div className="bg-blue-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span>Specialization</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.specialization || ''}
                        onChange={(e) => handleInputChange('specialization', e.target.value)}
                        className="w-full p-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                        placeholder="e.g., Cardiologist, Dermatologist"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.specialization || 'Not specified'}
                      </p>
                    )}
                  </div>

                  {/* Qualification */}
                  <div className="bg-green-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <Award className="w-4 h-4 text-green-600" />
                      <span>Qualification</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.qualification || ''}
                        onChange={(e) => handleInputChange('qualification', e.target.value)}
                        className="w-full p-3 border-2 border-green-200 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200"
                        placeholder="e.g., MBBS, MD"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.qualification || 'Not specified'}
                      </p>
                    )}
                  </div>

                  {/* Experience */}
                  <div className="bg-purple-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span>Experience</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.experience || ''}
                        onChange={(e) => handleInputChange('experience', e.target.value)}
                        className="w-full p-3 border-2 border-purple-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200"
                        placeholder="e.g., 5 years"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.experience || 'Not specified'}
                      </p>
                    )}
                  </div>

                  {/* Fees */}
                  <div className="bg-amber-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-amber-600" />
                      <span>Consultation Fees</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.fees || ''}
                        onChange={(e) => handleInputChange('fees', e.target.value)}
                        className="w-full p-3 border-2 border-amber-200 rounded-lg focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all duration-200"
                        placeholder="e.g., ₹500"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.fees || 'Not specified'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Clinic Information */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span>Clinic Information</span>
                </h3>
                
                <div className="space-y-4">
                  {/* Clinic Name */}
                  <div className="bg-teal-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-teal-600" />
                      <span>Clinic Name</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.clinic_name || ''}
                        onChange={(e) => handleInputChange('clinic_name', e.target.value)}
                        className="w-full p-3 border-2 border-teal-200 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-200"
                        placeholder="e.g., City Medical Center"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.clinic_name || 'Not specified'}
                      </p>
                    )}
                  </div>

                  {/* Clinic Address */}
                  <div className="bg-rose-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-rose-600" />
                      <span>Clinic Address</span>
                    </label>
                    {isEditing ? (
                      <textarea
                        value={doctor.clinic_address || ''}
                        onChange={(e) => handleInputChange('clinic_address', e.target.value)}
                        rows={3}
                        className="w-full p-3 border-2 border-rose-200 rounded-lg focus:border-rose-500 focus:ring-2 focus:ring-rose-200 transition-all duration-200"
                        placeholder="Enter complete clinic address"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.clinic_address || 'Not specified'}
                      </p>
                    )}
                  </div>

                  {/* Availability */}
                  <div className="bg-indigo-50 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <span>Availability</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={doctor.availability || ''}
                        onChange={(e) => handleInputChange('availability', e.target.value)}
                        className="w-full p-3 border-2 border-indigo-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all duration-200"
                        placeholder="e.g., Mon-Fri 9AM-5PM"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {doctor.availability || 'Not specified'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;