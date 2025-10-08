import React, { useState, useEffect } from 'react';

interface Doctor {
  _id: string;
  name: string;
  email: string;
  specialization?: string;
  qualification?: string;
  experience?: string;
  clinic_name?: string;
  clinic_address?: string;
  availability?: string;
  fees?: string;
  description?: string;
}

interface DoctorDescriptionDisplayProps {
  doctorId: string;
}

const DoctorDescriptionDisplay: React.FC<DoctorDescriptionDisplayProps> = ({ doctorId }) => {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDoctorInfo();
  }, [doctorId]);

  const fetchDoctorInfo = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`http://localhost:5000/api/doctors/public/${doctorId}`);
      
      if (response.ok) {
        const data = await response.json();
        setDoctor(data);
      } else {
        setError('Doctor not found');
      }
    } catch (error) {
      console.error('Error fetching doctor info:', error);
      setError('Failed to load doctor information');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
          <div className="animate-pulse">
            <div className="flex items-center space-x-4 mb-6">
              <div className="bg-gray-300 rounded-full h-16 w-16"></div>
              <div className="space-y-2">
                <div className="bg-gray-300 h-4 w-32 rounded"></div>
                <div className="bg-gray-300 h-3 w-24 rounded"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="bg-gray-300 h-3 w-full rounded"></div>
              <div className="bg-gray-300 h-3 w-3/4 rounded"></div>
              <div className="bg-gray-300 h-3 w-5/6 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4 text-center">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Doctor Not Found</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Doctor Header */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-blue-100">
            <div className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-2xl flex-shrink-0">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Dr. {doctor.name}</h1>
                {doctor.specialization && (
                  <p className="text-xl text-blue-600 font-semibold mb-2">{doctor.specialization}</p>
                )}
                {doctor.qualification && (
                  <p className="text-gray-600 mb-2">{doctor.qualification}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {doctor.experience && (
                    <span className="bg-blue-50 px-3 py-1 rounded-full">
                      Experience: {doctor.experience}
                    </span>
                  )}
                  {doctor.fees && (
                    <span className="bg-green-50 px-3 py-1 rounded-full text-green-700">
                      Fees: {doctor.fees}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            {(doctor.clinic_name || doctor.clinic_address) && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-2">Clinic Information</h3>
                {doctor.clinic_name && (
                  <p className="text-gray-700 mb-1">{doctor.clinic_name}</p>
                )}
                {doctor.clinic_address && (
                  <p className="text-gray-600">{doctor.clinic_address}</p>
                )}
                {doctor.availability && (
                  <p className="text-gray-600 mt-2">Available: {doctor.availability}</p>
                )}
              </div>
            )}
          </div>

          {/* Doctor Description */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">About Dr. {doctor.name}</h2>
            {doctor.description ? (
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
                  {doctor.description}
                </p>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Description Available</h3>
                <p className="text-gray-500">The doctor hasn't added a description yet.</p>
              </div>
            )}
          </div>

          {/* Contact Section */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Book an Appointment</h3>
            <p className="mb-6 opacity-90">
              Ready to consult with Dr. {doctor.name}? Book your appointment today for professional healthcare services.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-white text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                Book Appointment
              </button>
              <button className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                Video Consultation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDescriptionDisplay;