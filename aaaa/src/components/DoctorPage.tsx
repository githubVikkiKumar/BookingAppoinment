import React, { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Star, DollarSign, X, Users, Award, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from './Footer';
import LoginModal from './LoginModal';
import UserRegistrationModal from './UserRegistrationModal';
import ForgotPasswordModal from './ForgotPasswordModal';

interface Doctor {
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
  createdAt: string;
  updatedAt: string;
}

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh',
  'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep', 'Puducherry'
];

const specialties = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Oncology', 'Pediatrics', 'Dermatology', 'Gastroenterology',
  'Psychiatry', 'Endocrinology', 'Ophthalmology', 'Pulmonology', 'Nephrology', 'Rheumatology', 'Urology',
  'Gynecology', 'Allergy & Immunology', 'Hematology', 'Infectious Disease', 'Anesthesiology', 'Radiology',
  'Physical Therapy', 'Dentistry', 'Podiatry', 'Otolaryngology', 'Geriatrics', 'Neonatology',
  'Plastic Surgery', 'Sports Medicine', 'Pathology', 'Emergency Medicine', 'General Medicine'
];






const DoctorPage = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  
  // Real-time rating states
  const [averageRating, setAverageRating] = useState<number>(4.8);
  const [totalRatings, setTotalRatings] = useState<number>(0);

  // Extract city and state from clinic address
  const parseLocation = (address: string) => {
    if (!address) return { city: 'Not specified', state: 'Not specified' };

    const parts = address.split(',').map(part => part.trim());
    if (parts.length >= 2) {
      return {
        city: parts[parts.length - 2] || 'Not specified',
        state: parts[parts.length - 1] || 'Not specified'
      };
    }
    return { city: address, state: 'Not specified' };
  };

  // Generate rating based on experience
  const generateRating = (experience: string) => {
    const expNum = parseInt(experience) || 0;
    return Math.min(4.2 + (expNum * 0.05), 5.0);
  };

  // Fetch real-time average rating
  const fetchAverageRating = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/ratings/average');
      if (response.ok) {
        const data = await response.json();
        setAverageRating(data.averageRating || 4.8);
        setTotalRatings(data.totalRatings || 0);
      }
    } catch (error) {
      console.error('Error fetching average rating:', error);
      // Keep default values if fetch fails
    }
  };

  // Strict authentication check - only for USER role
  const isUserAuthenticated = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');

    if (!token || !userData) {
      return false;
    }

    try {
      const parsedUserData = JSON.parse(userData);
      // Must have user data with valid fields and NOT be doctor/medical
      if (!parsedUserData.id || !parsedUserData.email) {
        return false;
      }

      // Additional check: ensure we don't have doctor data
      const doctorData = localStorage.getItem('doctorData');

      // If doctor data exists, this is not a regular user
      if (doctorData) {
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  };

  // Handle appointment booking - Fixed authentication flow
  const handleAppointmentClick = (doctor: Doctor) => {
    console.log('=== APPOINTMENT BOOKING FLOW START ===');
    console.log('Doctor selected:', doctor.name);

    // Check current authentication status
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    const doctorData = localStorage.getItem('doctorData');

    console.log('Current localStorage status:');
    console.log('- token:', !!token);
    console.log('- userData:', !!userData);
    console.log('- doctorData:', !!doctorData);

    // If no token or userData, definitely show login modal
    if (!token || !userData) {
      console.log('❌ No authentication found - showing login modal');
      setSelectedDoctor(doctor);
      openModal(doctor, 'login');
      return;
    }

    // If doctor data exists, clear it and force user login
    if (doctorData) {
      console.log('❌ Doctor logged in - clearing and forcing user login');
      localStorage.removeItem('doctorData');
      setSelectedDoctor(doctor);
      openModal(doctor, 'login');
      return;
    }

    // Validate userData
    try {
      const parsedUserData = JSON.parse(userData);
      if (!parsedUserData.id || !parsedUserData.email || !parsedUserData.name) {
        console.log('❌ Invalid user data - showing login modal');
        localStorage.removeItem('userData');
        localStorage.removeItem('token');
        setSelectedDoctor(doctor);
        openModal(doctor, 'login');
        return;
      }

      // User is properly authenticated - proceed to appointment
      console.log('✅ User authenticated - proceeding to appointment booking');
      console.log('User details:', {
        id: parsedUserData.id,
        name: parsedUserData.name,
        email: parsedUserData.email
      });
      navigate(`/appointment/${doctor._id}`);

    } catch (error) {
      console.log('❌ Error parsing user data - showing login modal');
      localStorage.removeItem('userData');
      localStorage.removeItem('token');
      setSelectedDoctor(doctor);
      openModal(doctor, 'login');
    }
  };

  // Handle successful login from modal
  const handleLoginSuccess = () => {
    console.log('=== LOGIN SUCCESS HANDLER ===');

    // Wait a moment for localStorage to be updated
    setTimeout(() => {
      if (isUserAuthenticated() && selectedDoctor) {
        console.log('✅ User authenticated after login - navigating to appointment');
        closeModal();
        navigate(`/appointment/${selectedDoctor._id}`);
      } else {
        console.log('❌ Authentication failed after login');
        alert('Login successful, but there was an issue. Please try again.');
        closeModal();
      }
    }, 300);
  };

  // Handle modal form submission
  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log('Modal form submitted - calling login success handler');
    handleLoginSuccess();
  };

  // Modal functions
  const openModal = (doctor: Doctor, mode: 'login' | 'signup' | 'forgot' = 'login') => {
    console.log('Opening modal:', mode, 'for doctor:', doctor.name);
    setSelectedDoctor(doctor);
    setIsModalOpen(true);
    setLoginMode(mode);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    console.log('Closing modal');
    setIsModalOpen(false);
    setLoginMode('login');
    document.body.style.overflow = 'auto';

    // Clear selected doctor after a delay
    setTimeout(() => {
      setSelectedDoctor(null);
    }, 500);
  };

  const switchLoginMode = (mode: 'login' | 'signup' | 'forgot') => {
    setLoginMode(mode);
  };

  // Fetch doctors from API
  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching doctors from API...');
      const response = await fetch('http://localhost:5000/api/doctors/all', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Fetched', data.length, 'doctors');
        setDoctors(data);
      } else {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        setError(`API Error: ${response.status} - ${errorText}`);
      }
    } catch (error: any) {
      console.error('Network error:', error);
      setError(`Network error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchDoctors();
    fetchAverageRating();
    
    // Set up real-time rating updates every 30 seconds
    const ratingInterval = setInterval(() => {
      fetchAverageRating();
    }, 30000);
    
    return () => clearInterval(ratingInterval);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  // Filter doctors based on search criteria
  let filteredDoctors = doctors.filter(doc => {
    const location = parseLocation(doc.clinic_address || '');

    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      if (
        !doc.name.toLowerCase().includes(searchLower) &&
        !(doc.specialization || '').toLowerCase().includes(searchLower) &&
        !location.city.toLowerCase().includes(searchLower) &&
        !location.state.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }

    if (selectedState && location.state.toLowerCase() !== selectedState.toLowerCase()) {
      return false;
    }

    if (selectedSpecialty && (doc.specialization || '').toLowerCase() !== selectedSpecialty.toLowerCase()) {
      return false;
    }

    return true;
  });

  // Sort doctors by experience and rating
  filteredDoctors.sort((a, b) => {
    const aExp = parseInt(a.experience || '0');
    const bExp = parseInt(b.experience || '0');
    const aRating = generateRating(a.experience || '0');
    const bRating = generateRating(b.experience || '0');

    if (bRating !== aRating) {
      return bRating - aRating;
    }
    return bExp - aExp;
  });

  const clearFilters = () => {
    setSelectedState('');
    setSearchQuery('');
    setSelectedSpecialty('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center space-x-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600 font-medium text-lg">Loading doctors...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Error Loading Doctors</h3>
          <p className="text-gray-600 mb-6 text-sm">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={fetchDoctors}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Debug Panel - Remove in production */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        <button
          onClick={() => {
            localStorage.clear();
            window.location.reload();
          }}
          className="block bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs"
          title="Clear all localStorage and reload"
        >
          Clear Auth
        </button>
        <button
          onClick={() => {
            const auth = isUserAuthenticated();
            alert(`User Authenticated: ${auth}`);
            console.log('Auth status:', auth);
            console.log('localStorage:', {
              token: !!localStorage.getItem('token'),
              userData: !!localStorage.getItem('userData'),
              doctorData: !!localStorage.getItem('doctorData')
            });
          }}
          className="block bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs"
          title="Check authentication status"
        >
          Check Auth
        </button>
      </div>

      {/* Header Section */}
      <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-cyan-600 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              <span className="block">Find Top Doctors</span>
              <span className="block text-3xl sm:text-4xl lg:text-5xl text-blue-200 mt-2">Near You</span>
            </h1>
            <p className="text-xl sm:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Connect with experienced healthcare professionals across India
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm sm:text-base">
              <div className="flex items-center bg-white bg-opacity-20 rounded-full px-4 py-2">
                <Users className="w-5 h-5 mr-2" />
                <span>{doctors.length}+ Doctors</span>
              </div>
              <div className="flex items-center bg-white bg-opacity-20 rounded-full px-4 py-2">
                <Star className="w-5 h-5 mr-2" />
                <span>{averageRating.toFixed(1)}+ Rating</span>
              </div>
              <div className="flex items-center bg-white bg-opacity-20 rounded-full px-4 py-2">
                <Clock className="w-5 h-5 mr-2" />
                <span>24/7 Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by doctor name, specialty, or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-lg"
              />
            </div>

            {/* Specialty Filter */}
            <div className="lg:w-64">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-lg appearance-none bg-white"
              >
                <option value="">All Specialties</option>
                {specialties.map(specialty => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div className="lg:w-64">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-lg appearance-none bg-white"
              >
                <option value="">All States</option>
                {indianStates.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* Clear Filters */}
            {(selectedState || searchQuery || selectedSpecialty) && (
              <button
                onClick={clearFilters}
                className="flex items-center px-6 py-4 text-gray-600 hover:text-red-600 border border-gray-200 rounded-xl hover:border-red-200 transition-all duration-200"
              >
                <X className="w-5 h-5 mr-2" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-8">
          <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-100">
            <p className="text-gray-700 font-medium">
              <span className="text-blue-600 font-bold">{filteredDoctors.length}</span> doctor{filteredDoctors.length !== 1 ? 's' : ''} found
              {selectedState && <span className="text-gray-500"> in {selectedState}</span>}
              {selectedSpecialty && <span className="text-gray-500"> for {selectedSpecialty}</span>}
            </p>
          </div>
        </div>

        {/* Doctors Grid */}
        {filteredDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredDoctors.map((doc, index) => {
              const location = parseLocation(doc.clinic_address || '');
              const rating = generateRating(doc.experience || '0');
              const experienceYears = parseInt(doc.experience || '0') || 0;

              return (
                <div
                  key={doc._id}
                  className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 ease-in-out overflow-hidden border border-gray-100 group hover:-translate-y-2 hover:scale-105 relative ${index === 0 ? 'ring-2 ring-yellow-400' : ''}`}
                  style={{
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>

                  {/* Top Doctor Badge */}
                  {index === 0 && (
                    <div className="absolute top-4 left-4 z-20">
                      <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center shadow-lg animate-pulse">
                        <Award className="w-4 h-4 mr-1" />
                        Top Doctor
                      </div>
                    </div>
                  )}

                  {/* Doctor Image */}
                  <div className="relative overflow-hidden">
                    <div className="aspect-w-16 aspect-h-12 bg-gradient-to-br from-blue-100 to-cyan-100">
                      {doc.profile_image ? (
                        <img
                          src={doc.profile_image}
                          alt={doc.name}
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name)}&size=300&background=4F46E5&color=fff&rounded=true&bold=true`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-blue-400 to-indigo-600 group-hover:from-blue-500 group-hover:to-indigo-700 transition-all duration-500">
                          <div className="text-white text-6xl font-bold group-hover:scale-110 transition-transform duration-300">
                            {doc.name.charAt(0).toUpperCase()}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Rating Badge */}
                    <div className="absolute top-4 right-4 bg-white bg-opacity-95 backdrop-blur-sm rounded-lg px-2 py-1 group-hover:bg-opacity-100 group-hover:shadow-lg transition-all duration-300 z-20">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 fill-current mr-1 group-hover:scale-110 transition-transform duration-200" />
                        <span className="text-sm font-semibold text-gray-800">{rating.toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Verification Status Badge */}
                    <div className="absolute top-4 left-4 z-20">
                      {doc.certificate && doc.certificate.verificationStatus === 'verified' ? (
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center shadow-lg">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Verified Doctor
                        </div>
                      ) : (
                        <div className="bg-gradient-to-r from-gray-400 to-gray-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center shadow-lg">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Not Verified
                        </div>
                      )}
                    </div>

                    {/* Animated shine effect */}
                    <div className="absolute inset-0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  </div>

                  {/* Doctor Info */}
                  <div className="p-6 relative z-10">
                    <div className="mb-4 group-hover:transform group-hover:translate-y-0 transition-all duration-300">
                      <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors duration-300">{doc.name}</h3>
                      <p className="text-blue-600 font-medium group-hover:text-blue-700 transition-colors duration-300">{doc.specialization || 'General Medicine'}</p>
                      {doc.qualification && (
                        <p className="text-gray-600 text-sm group-hover:text-gray-700 transition-colors duration-300">{doc.qualification}</p>
                      )}
                    </div>

                    {/* Details */}
                    <div className="space-y-2 mb-4 group-hover:transform group-hover:scale-105 transition-all duration-300 origin-left">
                      {experienceYears > 0 && (
                        <div className="flex items-center text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                          <Users className="w-4 h-4 mr-3 text-blue-500 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-200" />
                          <span className="text-sm">{experienceYears} years experience</span>
                        </div>
                      )}
                      <div className="flex items-center text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                        <MapPin className="w-4 h-4 mr-3 text-green-500 group-hover:text-green-600 group-hover:scale-110 transition-all duration-200" />
                        <span className="text-sm">{location.city}, {location.state}</span>
                      </div>
                      {doc.fees && (
                        <div className="flex items-center text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                          <DollarSign className="w-4 h-4 mr-3 text-purple-500 group-hover:text-purple-600 group-hover:scale-110 transition-all duration-200" />
                          <span className="text-sm">{doc.fees} consultation</span>
                        </div>
                      )}
                    </div>

                    {/* Clinic Info */}
                    {doc.clinic_name && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 group-hover:shadow-md transition-all duration-300">
                        <p className="text-sm font-medium text-gray-800 group-hover:text-gray-900 transition-colors duration-300">{doc.clinic_name}</p>
                        {doc.availability && (
                          <p className="text-xs text-gray-600 mt-1 flex items-center group-hover:text-gray-700 transition-colors duration-300">
                            <Clock className="w-3 h-3 mr-1 group-hover:scale-110 transition-transform duration-200" />
                            {doc.availability}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 group-hover:transform group-hover:scale-105 transition-all duration-300">
                      {/* Main Button */}
                      <button
                        onClick={() => {
                          const token = localStorage.getItem('token');
                          const userData = localStorage.getItem('userData');

                          if (!token || !userData) {
                            openModal(doc, 'login');
                          } else {
                            navigate(`/appointment/${doc._id}`);
                          }
                        }}
                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium py-2 px-3 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg text-sm"
                      >
                        Book Appointment
                      </button>

                      {/* Second Row - View Profile Button */}
                      <button
                        onClick={async () => {
                          // Fire-and-forget profile view notification (if user is logged in)
                          try {
                            const token = localStorage.getItem('token');
                            if (token) {
                              await fetch(`http://localhost:5000/api/doctors/${doc._id}/profile-view`, {
                                method: 'POST',
                                headers: {
                                  'Content-Type': 'application/json',
                                  'Authorization': `Bearer ${token}`
                                }
                              });
                            }
                          } catch (e) {
                            // silent
                          }
                          navigate(`/doctor-profile/${doc._id}`);
                        }}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg text-sm"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>

                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                    <div className="absolute inset-0 rounded-2xl shadow-2xl shadow-blue-500/25"></div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // No Doctors Found
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No doctors found</h3>
              <p className="text-gray-600 mb-6">
                {selectedState && searchQuery
                  ? `No doctors found matching "${searchQuery}" in ${selectedState}`
                  : selectedState
                    ? `No doctors found in ${selectedState}`
                    : searchQuery
                      ? `No doctors found matching "${searchQuery}"`
                      : selectedSpecialty
                        ? `No doctors found for ${selectedSpecialty}`
                        : 'No doctors registered yet. Please check back later.'
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {(selectedState || searchQuery || selectedSpecialty) && (
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
                  >
                    Clear Filters
                  </button>
                )}
                <button
                  onClick={fetchDoctors}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium flex items-center gap-2 justify-center"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div
          className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-[1000]"
          onClick={closeModal}
        >
          <div
            className="modal-content bg-white/95 backdrop-blur-xl p-6 rounded-2xl w-11/12 max-w-md max-h-[90vh] overflow-y-auto shadow-[0_20px_40px_rgba(0,0,0,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            {loginMode === 'login' && (
              <LoginModal
                onClose={closeModal}
                onSubmit={handleSubmit}
                onSwitchToSignup={() => switchLoginMode('signup')}
                onSwitchToForgot={() => switchLoginMode('forgot')}
              />
            )}
            {loginMode === 'signup' && (
              <UserRegistrationModal
                onClose={closeModal}
                onSubmit={handleSubmit}
              />
            )}
            {loginMode === 'forgot' && (
              <ForgotPasswordModal
                onClose={closeModal}
                onSubmit={handleSubmit}
                onSwitchToLogin={() => switchLoginMode('login')}
              />
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default DoctorPage;