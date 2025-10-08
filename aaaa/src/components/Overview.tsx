import React from 'react';
import { useNavigate } from 'react-router-dom';

// Types
interface Prescription {
  _id: string;
  doctorId: string | {
    _id: string;
    name: string;
    specialization: string;
    clinic_name?: string;
  };
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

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

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface OverviewProps {
  user: User;
  prescriptions: Prescription[];
  appointments: Appointment[];
  prescriptionsLoading: boolean;
  appointmentsLoading: boolean;
  onRefresh: () => void;
  lastUpdateTime?: Date;
}

const Overview: React.FC<OverviewProps> = ({
  user,
  prescriptions,
  appointments,
  prescriptionsLoading,
  appointmentsLoading,
  onRefresh,
  lastUpdateTime
}) => {
  const navigate = useNavigate();

  // Debug logging with more detail
  console.log('Overview component received data:');
  console.log('User:', user);
  console.log('Appointments:', appointments);
  console.log('Appointments length:', appointments?.length || 0);
  console.log('Appointments loading:', appointmentsLoading);
  console.log('Prescriptions:', prescriptions);
  console.log('Prescriptions length:', prescriptions?.length || 0);
  
  // Log each appointment for debugging
  if (appointments && appointments.length > 0) {
    console.log('Appointments details:');
    appointments.forEach((apt, index) => {
      console.log(`Appointment ${index}:`, {
        id: apt._id,
        doctorName: apt.doctorName,
        date: apt.appointmentDate,
        time: apt.appointmentTime,
        status: apt.appointmentStatus,
        paymentStatus: apt.paymentStatus
      });
    });
  }

  // Safe array operations with proper filtering
  const safeAppointments = Array.isArray(appointments) ? appointments : [];
  const safePrescriptions = Array.isArray(prescriptions) ? prescriptions : [];

  const upcomingAppointments = safeAppointments.filter(
    app => app && app.appointmentDate && 
    new Date(app.appointmentDate) >= new Date() && 
    app.appointmentStatus !== 'cancelled'
  ).slice(0, 3);

  const recentPrescriptions = safePrescriptions.slice(0, 3);

  // Calculate stats
  const totalAppointments = safeAppointments.length;
  const upcomingCount = upcomingAppointments.length;
  const totalPrescriptions = safePrescriptions.length;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome back, {user.name}!</h2>
            <p className="text-blue-100">Here's your health overview for today</p>
          </div>
          <div className="text-right">
            {lastUpdateTime && (
              <p className="text-xs text-blue-200 mb-2">
                Last updated: {lastUpdateTime.toLocaleTimeString()}
              </p>
            )}
            <button
              onClick={onRefresh}
              className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition-colors"
              disabled={appointmentsLoading || prescriptionsLoading}
            >
              {appointmentsLoading || prescriptionsLoading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Prescriptions Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Prescriptions</p>
              <div className="flex items-center space-x-2">
                <p className="text-2xl font-bold text-gray-900">
                  {prescriptionsLoading ? (
                    <div className="animate-pulse bg-gray-300 rounded w-8 h-8"></div>
                  ) : (
                    totalPrescriptions
                  )}
                </p>
                {!prescriptionsLoading && totalPrescriptions > 0 && (
                  <span className="text-xs text-green-600 font-medium">+{totalPrescriptions}</span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {totalPrescriptions === 0 ? 'No prescriptions yet' : 'Available prescriptions'}
              </p>
            </div>
          </div>
        </div>

        {/* Total Appointments Card */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="ml-4 flex-1">
              <p className="text-sm text-gray-600">Total Appointments</p>
              <div className="flex items-center space-x-2">
                <p className="text-2xl font-bold text-gray-900">
                  {appointmentsLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                      <span className="text-sm text-gray-500">Loading...</span>
                    </div>
                  ) : (
                    <span className={totalAppointments > 0 ? 'text-green-600' : 'text-gray-400'}>
                      {totalAppointments}
                    </span>
                  )}
                </p>
                {!appointmentsLoading && totalAppointments > 0 && (
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                      +{totalAppointments} booked
                    </span>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {appointmentsLoading 
                  ? 'Fetching appointments...' 
                  : totalAppointments === 0 
                    ? 'No appointments yet' 
                    : `${totalAppointments} total appointments booked`
                }
              </p>
              {!appointmentsLoading && totalAppointments === 0 && (
                <button
                  onClick={() => navigate('/doctors')}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium mt-1"
                >
                  Book your first appointment →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Upcoming Appointments Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Upcoming Appointments</p>
              <div className="flex items-center space-x-2">
                <p className="text-2xl font-bold text-gray-900">
                  {appointmentsLoading ? (
                    <div className="animate-pulse bg-gray-300 rounded w-8 h-8"></div>
                  ) : (
                    <span className={upcomingCount > 0 ? 'text-yellow-600' : 'text-gray-400'}>
                      {upcomingCount}
                    </span>
                  )}
                </p>
                {!appointmentsLoading && upcomingCount > 0 && (
                  <span className="text-xs text-yellow-600 font-medium bg-yellow-50 px-2 py-1 rounded">
                    Next soon
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {appointmentsLoading 
                  ? 'Checking schedule...' 
                  : upcomingCount === 0 
                    ? 'No upcoming appointments' 
                    : `${upcomingCount} scheduled appointments`
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Upcoming Appointments</h3>
              {appointmentsLoading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              )}
            </div>
          </div>
          <div className="p-6">
            {appointmentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <div className="mb-4">
                  <svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-gray-500 mb-3">No upcoming appointments</p>
                <button
                  onClick={() => navigate('/doctors')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  Book an appointment
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment._id} className="p-3 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">Dr. {appointment.doctorName}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                        </p>
                        <span className="inline-block mt-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {appointment.appointmentStatus}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-medium text-blue-600">₹{appointment.consultationFee}</span>
                        <p className="text-xs text-gray-500 capitalize">{appointment.appointmentType}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {totalAppointments > 3 && (
                  <div className="text-center pt-2">
                    <button
                      onClick={() => navigate('/patient-dashboard?section=appointments')}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View all {totalAppointments} appointments →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Video Meeting */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Video Meeting</h3>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-600 font-medium">Live</span>
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center py-8">
              <div className="mb-4">
                <svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-500 mb-3">No active video meetings</p>
              <p className="text-xs text-gray-400 mb-4">Join your scheduled video consultations</p>
              <button
                onClick={() => navigate('/doctors')}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
              >
                Schedule Video Call
              </button>
            </div>
          </div>
        </div>

        {/* Recent Prescriptions */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Recent Prescriptions</h3>
              {prescriptionsLoading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              )}
            </div>
          </div>
          <div className="p-6">
            {prescriptionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentPrescriptions.length === 0 ? (
              <div className="text-center py-8">
                <div className="mb-4">
                  <svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-gray-500">No prescriptions yet</p>
                <p className="text-xs text-gray-400 mt-1">Prescriptions from doctors will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPrescriptions.map((prescription) => (
                  <div key={prescription._id} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">
                      Prescription #{prescription._id.slice(-6).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(prescription.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {prescription.medicines?.length || 0} medicines
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/doctors')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group"
          >
            <div className="text-blue-600 mb-2 group-hover:scale-110 transition-transform">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900">Find Doctors</h4>
            <p className="text-sm text-gray-600">Browse and book appointments</p>
          </button>
          
          <button
            onClick={() => navigate('/doctors')}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group"
          >
            <div className="text-green-600 mb-2 group-hover:scale-110 transition-transform">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900">Book Appointment</h4>
            <p className="text-sm text-gray-600">Schedule a new appointment</p>
          </button>
          
          <button
            onClick={onRefresh}
            disabled={appointmentsLoading || prescriptionsLoading}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-purple-600 mb-2 group-hover:scale-110 transition-transform">
              <svg className={`h-6 w-6 ${appointmentsLoading || prescriptionsLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900">
              {appointmentsLoading || prescriptionsLoading ? 'Refreshing...' : 'Refresh'}
            </h4>
            <p className="text-sm text-gray-600">Update your data</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Overview;