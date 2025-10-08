import React, { useState } from 'react';
import LoginModal from './LoginModal';
import UserRegistrationModal from './UserRegistrationModal';
import ForgotPasswordModal from './ForgotPasswordModal';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
  rating: number;
  experience: number;
  imgSrc: string;
  isVerified?: boolean;
}

const featuredDoctors: Doctor[] = [
  {
    id: 1,
    name: 'Dr. Aarav Sharma',
    specialty: 'Cardiology',
    rating: 4.9,
    experience: 15,
    imgSrc: 'https://ui-avatars.com/api/?name=Aarav+Sharma&size=200&background=4F46E5&color=fff&rounded=true&bold=true',
    isVerified: true,
  },
  {
    id: 2,
    name: 'Dr. Ananya Verma',
    specialty: 'Dermatology',
    rating: 4.8,
    experience: 12,
    imgSrc: 'https://ui-avatars.com/api/?name=Ananya+Verma&size=200&background=10B981&color=fff&rounded=true&bold=true',
    isVerified: true,
  },
  {
    id: 3,
    name: 'Dr. Vivaan Kumar',
    specialty: 'Neurology',
    rating: 4.7,
    experience: 14,
    imgSrc: 'https://ui-avatars.com/api/?name=Vivaan+Kumar&size=200&background=F59E0B&color=fff&rounded=true&bold=true',
    isVerified: false,
  },
  {
    id: 4,
    name: 'Dr. Saanvi Reddy',
    specialty: 'Pediatrics',
    rating: 4.9,
    experience: 10,
    imgSrc: 'https://ui-avatars.com/api/?name=Saanvi+Reddy&size=200&background=EF4444&color=fff&rounded=true&bold=true',
    isVerified: true,
  },
  {
    id: 5,
    name: 'Dr. Rajesh Gupta',
    specialty: 'Orthopedics',
    rating: 4.8,
    experience: 18,
    imgSrc: 'https://ui-avatars.com/api/?name=Rajesh+Gupta&size=200&background=8B5CF6&color=fff&rounded=true&bold=true',
    isVerified: false,
  },
  {
    id: 6,
    name: 'Dr. Priya Singh',
    specialty: 'Gynecology',
    rating: 4.9,
    experience: 13,
    imgSrc: 'https://ui-avatars.com/api/?name=Priya+Singh&size=200&background=EC4899&color=fff&rounded=true&bold=true',
    isVerified: true,
  },
  {
    id: 7,
    name: 'Dr. Arjun Patel',
    specialty: 'Oncology',
    rating: 4.7,
    experience: 20,
    imgSrc: 'https://ui-avatars.com/api/?name=Arjun+Patel&size=200&background=06B6D4&color=fff&rounded=true&bold=true',
    isVerified: false,
  },
  {
    id: 8,
    name: 'Dr. Kavya Nair',
    specialty: 'Psychiatry',
    rating: 4.8,
    experience: 11,
    imgSrc: 'https://ui-avatars.com/api/?name=Kavya+Nair&size=200&background=84CC16&color=fff&rounded=true&bold=true',
    isVerified: true,
  },
];

const FeaturedDoctor: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'signup' | 'forgot'>('login');

  const openModal = () => {
    setIsModalOpen(true);
    setLoginMode('login'); // Start with login mode
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setLoginMode('login');
    document.body.style.overflow = 'auto';
  };

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log('Login submitted');
    closeModal();
  };

  const switchLoginMode = (mode: 'login' | 'signup' | 'forgot') => {
    setLoginMode(mode);
  };

  const getSpecialtyColor = (specialty: string) => {
    const colors = {
      'Cardiology': 'from-red-500 to-pink-500',
      'Dermatology': 'from-green-500 to-emerald-500',
      'Neurology': 'from-purple-500 to-indigo-500',
      'Pediatrics': 'from-yellow-500 to-orange-500',
      'Orthopedics': 'from-blue-500 to-cyan-500',
      'Gynecology': 'from-pink-500 to-rose-500',
      'Oncology': 'from-indigo-500 to-purple-500',
      'Psychiatry': 'from-teal-500 to-green-500',
    };
    return colors[specialty as keyof typeof colors] || 'from-blue-500 to-indigo-500';
  };

  return (
    <div className="py-24 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-pink-200/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-4">
            Featured Doctors
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 mx-auto rounded-full mb-4"></div>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Meet our exceptional healthcare professionals dedicated to providing world-class medical care
          </p>
        </div>

        {/* Doctors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {featuredDoctors.map((doc, index) => (
            <div 
              key={doc.id} 
              className="group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 overflow-hidden border border-gray-100"
              style={{
                animationDelay: `${index * 100}ms`
              }}
            >
              {/* Card Content */}
              <div className="p-8 flex flex-col items-center text-center h-full">
                
                {/* Rating Badge - Top Right */}
                <div className="absolute top-4 right-4">
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
                    <svg className="w-4 h-4 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    <span className="text-green-700 font-semibold text-sm">{doc.rating}</span>
                  </div>
                </div>

                {/* Verification Status Badge - Top Left */}
                <div className="absolute top-4 left-4">
                  {doc.isVerified ? (
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center shadow-lg">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Verified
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

                {/* Doctor Image */}
                <div className="relative mb-6 group-hover:scale-110 transition-transform duration-500">
                  <img 
                    src={doc.imgSrc} 
                    alt={doc.name} 
                    className="w-24 h-24 rounded-full object-cover shadow-lg border-4 border-white" 
                  />
                  {/* Online Status */}
                  <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-green-300 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Doctor Name */}
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                  {doc.name}
                </h3>

                {/* Specialty Badge */}
                <div className={`inline-block px-6 py-2 rounded-full bg-gradient-to-r ${getSpecialtyColor(doc.specialty)} text-white text-sm font-semibold shadow-md mb-6 group-hover:shadow-lg transform group-hover:scale-105 transition-all duration-300`}>
                  {doc.specialty}
                </div>

                {/* Experience and Location Info */}
                <div className="space-y-4 mb-8 w-full">
                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">{doc.experience} years experience</span>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="font-medium">Delhi, India</span>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    <span className="font-bold text-lg">₹{Math.floor(Math.random() * 1000) + 500} consultation</span>
                  </div>
                </div>

                {/* CTA Button */}
                <button 
                  className={`w-full rounded-2xl bg-gradient-to-r ${getSpecialtyColor(doc.specialty)} text-white font-semibold py-4 px-6 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden group-hover:from-blue-600 group-hover:to-indigo-600`}
                  onClick={openModal}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Book Appointment
                    <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </button>
              </div>

              {/* Subtle border glow on hover */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-sm"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-[1000]" onClick={closeModal}>
          <div className="modal-content bg-white/95 backdrop-blur-xl p-6 rounded-2xl w-11/12 max-w-md max-h-[90vh] overflow-y-auto shadow-[0_20px_40px_rgba(0,0,0,0.15)]" onClick={(e) => e.stopPropagation()}>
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
    </div>
  );
};

export default FeaturedDoctor;