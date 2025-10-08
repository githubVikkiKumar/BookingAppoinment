import React from 'react';
import { useNavigate } from 'react-router-dom';

// Types
interface Appointment {
  _id: string;
  doctorId: string | {
    _id: string;
    name: string;
    specialization: string;
    clinic_name?: string;
    profile_image?: string;
    phone?: string;
    email?: string;
    qualification?: string;
    experience?: string;
    clinic_address?: string;
    description?: string;
  };
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  appointmentStatus: string;
  paymentStatus: string;
  symptoms: string;
  consultationFee: number;
  createdAt: string;
}

interface Doctor {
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
  profile_image: string;
  description: string;
}

interface MyAppointmentsProps {
  appointments: Appointment[];
  doctors: Doctor[];
  loading: boolean;
  lastUpdateTime: Date;
  onRefresh: () => void;
  onRateDoctor?: (doctorId: string, appointmentId: string, doctorName: string) => void;
}

const MyAppointments: React.FC<MyAppointmentsProps> = ({
  appointments,
  doctors,
  loading,
  lastUpdateTime,
  onRefresh,
  onRateDoctor
}) => {
  const navigate = useNavigate();

  // Debug logging
  console.log('MyAppointments received data:');
  console.log('Appointments:', appointments);
  console.log('Doctors:', doctors);
  console.log('Number of doctors:', doctors?.length || 0);
  
  // Debug each appointment's doctor ID
  if (appointments && appointments.length > 0) {
    console.log('Appointment doctor IDs:');
    appointments.forEach((apt, index) => {
      console.log(`Appointment ${index}: doctorId = ${apt.doctorId}`);
      const doctor = doctors?.find(d => d._id === apt.doctorId);
      console.log(`Found doctor for appointment ${index}:`, doctor ? 'YES' : 'NO');
      if (doctor) {
        console.log('Doctor details:', doctor.name, doctor.specialization);
      }
    });
  }

  // Check if doctors are still loading
  if (!doctors || doctors.length === 0) {
    console.log('No doctors data available yet');
  }

  const getDoctorDetails = (doctorId: string | { _id: string; name: string; specialization: string; clinic_name?: string; profile_image?: string; phone?: string; email?: string; qualification?: string; experience?: string; clinic_address?: string; description?: string }) => {
    console.log('Looking for doctor with ID:', doctorId);
    
    // First check if doctorId is already populated (object) - this is the preferred case
    if (typeof doctorId === 'object' && doctorId !== null && doctorId._id) {
      console.log('Doctor data is already populated from backend:', doctorId);
      return doctorId;
    }
    
    // If doctorId is a string, look in the doctors array as fallback
    if (typeof doctorId === 'string' && doctors && doctors.length > 0) {
      console.log('Doctor ID is string, looking in doctors array');
      console.log('Available doctor IDs:', doctors?.map(d => d._id));
      
      const doctor = doctors.find(d => {
        // Try both string comparison and ObjectId comparison
        return d._id === doctorId || d._id.toString() === doctorId.toString();
      });
      
      console.log('Found doctor in array:', doctor ? 'YES' : 'NO');
      if (doctor) {
        console.log('Doctor name:', doctor.name);
        return doctor;
      }
    }
    
    // Return undefined if no doctor found
    console.log('No doctor found for ID:', doctorId);
    return undefined;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Doctor Card Component
  const DoctorCard = ({ doctor, appointment }: { 
    doctor: Doctor | { _id: string; name: string; specialization: string; clinic_name?: string; profile_image?: string; phone?: string; email?: string; qualification?: string; experience?: string; clinic_address?: string; description?: string } | undefined, 
    appointment: Appointment 
  }) => {
    console.log('DoctorCard rendering with doctor:', doctor);
    console.log('DoctorCard rendering with appointment:', appointment);
    
    if (!doctor) {
      console.log('No doctor found, showing fallback card');
      return (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800">Dr. {appointment.doctorName || 'Unknown Doctor'}</h4>
              <p className="text-sm text-gray-600">Specialization not available</p>
              <p className="text-xs text-gray-500 mt-1">Doctor details loading...</p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200 hover:shadow-md transition-shadow">
        <div className="flex items-start space-x-4">
          {/* Doctor Profile Image */}
          <div className="flex-shrink-0">
            {doctor.profile_image ? (
              <img 
                src={doctor.profile_image} 
                alt={doctor.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-200"
              />
            ) : (
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center border-2 border-blue-200">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            )}
          </div>

          {/* Doctor Details */}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="text-lg font-semibold text-gray-800">Dr. {doctor.name}</h4>
                <p className="text-sm text-blue-600 font-medium">{doctor.specialization || 'General Medicine'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-700">₹{appointment.consultationFee || doctor.fees || 'N/A'}</p>
                <p className="text-xs text-gray-500">Consultation Fee</p>
              </div>
            </div>

            {/* Doctor Qualifications and Experience */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
              {doctor.qualification && (
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <span className="text-xs text-gray-600">{doctor.qualification}</span>
                </div>
              )}
              {doctor.experience && (
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs text-gray-600">{doctor.experience} years experience</span>
                </div>
              )}
            </div>

            {/* Clinic Information */}
            {doctor.clinic_name && (
              <div className="mb-2">
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">{doctor.clinic_name}</span>
                </div>
                {doctor.clinic_address && (
                  <p className="text-xs text-gray-600 ml-6">{doctor.clinic_address}</p>
                )}
              </div>
            )}

            {/* Contact Information */}
            <div className="flex items-center space-x-4 text-xs text-gray-600">
              {doctor.phone && (
                <div className="flex items-center space-x-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{doctor.phone}</span>
                </div>
              )}
              {doctor.email && (
                <div className="flex items-center space-x-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{doctor.email}</span>
                </div>
              )}
            </div>

            {/* Doctor Description */}
            {doctor.description && (
              <div className="mt-2">
                <p className="text-xs text-gray-600 line-clamp-2">{doctor.description}</p>
              </div>
            )}

            {/* Rating Button */}
            {onRateDoctor && (
              <div className="mt-4">
                <button
                  onClick={() => onRateDoctor(
                    typeof appointment.doctorId === 'string' ? appointment.doctorId : appointment.doctorId._id,
                    appointment._id,
                    doctor.name
                  )}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Rate Doctor
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">My Appointments</h2>
            <p className="text-sm text-gray-600 mt-1">View all your scheduled appointments</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-xs text-gray-500">
              Last updated: {lastUpdateTime.toLocaleTimeString()}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={onRefresh}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Refresh Appointments
              </button>
              <button
                onClick={() => window.location.reload()}
                className="text-xs text-green-600 hover:text-green-800 font-medium"
              >
                Refresh All Data
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Appointments Found</h3>
            <p className="text-gray-600 mb-6">You don't have any appointments yet. Book your first appointment to get started.</p>
            <button
              onClick={() => navigate('/book-appointment')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Book Appointment
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {appointments.map((appointment, index) => {
              const doctorDetails = getDoctorDetails(appointment.doctorId);
              return (
                <div key={appointment._id || index} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                  {/* Appointment Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        Appointment #{appointment._id ? appointment._id.slice(-6).toUpperCase() : `#${index + 1}`}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString() : 'Date not available'} at {appointment.appointmentTime || 'Not set'}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.appointmentStatus)}`}>
                        {appointment.appointmentStatus ? appointment.appointmentStatus.replace('-', ' ').toUpperCase() : 'UNKNOWN'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(appointment.paymentStatus)}`}>
                        {appointment.paymentStatus ? appointment.paymentStatus.toUpperCase() : 'UNKNOWN'}
                      </span>
                    </div>
                  </div>

                  {/* Doctor Card */}
                  <div className="mb-4">
                    <DoctorCard doctor={doctorDetails} appointment={appointment} />
                  </div>

                  {/* Appointment Details */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Appointment Type:</span>
                        <p className="text-gray-900 capitalize">{appointment.appointmentType ? appointment.appointmentType.replace('-', ' ') : 'Not specified'}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Consultation Fee:</span>
                        <p className="text-gray-900 font-semibold">₹{appointment.consultationFee || 'Not specified'}</p>
                      </div>
                    </div>
                    
                    {appointment.symptoms && (
                      <div className="mt-4">
                        <span className="font-medium text-gray-700 text-sm">Symptoms:</span>
                        <p className="text-sm text-gray-600 bg-white p-3 rounded mt-1 border">{appointment.symptoms}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Footer */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-500">
                        <span>Created: {appointment.createdAt ? new Date(appointment.createdAt).toLocaleString() : 'Unknown'}</span>
                        <span className="ml-4">ID: {appointment._id || 'N/A'}</span>
                      </div>
                      
                      {/* Rating Button for All Appointments */}
                      {onRateDoctor && (
                        <button
                          onClick={() => onRateDoctor(
                            typeof appointment.doctorId === 'string' ? appointment.doctorId : appointment.doctorId._id,
                            appointment._id,
                            appointment.doctorName
                          )}
                          className="px-4 py-2 bg-yellow-500 text-white text-sm font-medium rounded-lg hover:bg-yellow-600 transition-colors flex items-center space-x-2"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span>Rate Doctor</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointments;