import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Calendar, Clock, User, Phone, Mail, FileText } from 'lucide-react';

const AppointmentSuccess: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const appointment = location.state?.appointment;

  useEffect(() => {
    // Set flag in localStorage to trigger dashboard refresh
    localStorage.setItem('appointmentBooked', 'true');
    localStorage.setItem('refreshDashboard', Date.now().toString());
    
    // Clean up the flags after some time
    const cleanup = setTimeout(() => {
      localStorage.removeItem('appointmentBooked');
      localStorage.removeItem('refreshDashboard');
    }, 30000); // Clean up after 30 seconds
    
    return () => clearTimeout(cleanup);
  }, []);

  const navigateToDashboard = () => {
    // Set refresh flag before navigating
    localStorage.setItem('refreshDashboard', Date.now().toString());
    navigate('/patient-dashboard');
  };

  const navigateToAppointments = () => {
    // Set refresh flag before navigating
    localStorage.setItem('refreshDashboard', Date.now().toString());
    navigate('/patient-dashboard', { state: { activeSection: 'appointments' } });
  };

  if (!appointment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">No appointment data found</h2>
          <button
            onClick={navigateToDashboard}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Appointment Confirmed!</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your appointment has been successfully booked. We've sent a confirmation email with all the details.
          </p>
        </div>

        {/* Appointment Details Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Appointment Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Doctor Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Doctor</p>
                  <p className="font-semibold text-gray-900">Dr. {appointment.doctorName}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-semibold text-gray-900">{formatDate(appointment.appointmentDate)}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-semibold text-gray-900">{appointment.appointmentTime}</p>
                </div>
              </div>
            </div>

            {/* Patient Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="w-6 h-6 text-indigo-600" />
                <div>
                  <p className="text-sm text-gray-600">Patient</p>
                  <p className="font-semibold text-gray-900">{appointment.patientName}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-6 h-6 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold text-gray-900">{appointment.patientPhone}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-6 h-6 text-yellow-600" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold text-gray-900">{appointment.patientEmail}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Type & Fee */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-wrap gap-4">
              <div className="bg-blue-50 px-4 py-2 rounded-lg">
                <span className="text-blue-700 font-medium">
                  {appointment.appointmentType === 'in-person' ? 'In-Person Visit' : 
                   appointment.appointmentType === 'video' ? 'Video Consultation' : 'Phone Consultation'}
                </span>
              </div>
              <div className="bg-green-50 px-4 py-2 rounded-lg">
                <span className="text-green-700 font-medium">Fee: ₹{appointment.consultationFee}</span>
              </div>
              <div className="bg-purple-50 px-4 py-2 rounded-lg">
                <span className="text-purple-700 font-medium">Status: {appointment.appointmentStatus}</span>
              </div>
            </div>
          </div>

          {/* Symptoms */}
          {appointment.symptoms && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-start space-x-3">
                <FileText className="w-6 h-6 text-gray-600 mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-2">Symptoms/Reason for Visit</p>
                  <p className="text-gray-900">{appointment.symptoms}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Next Steps */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">What's Next?</h3>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <p className="text-gray-700">You'll receive a confirmation email within 5 minutes</p>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <p className="text-gray-700">The doctor will confirm your appointment within 2 hours</p>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <p className="text-gray-700">Please arrive 15 minutes early for in-person appointments</p>
            </div>
            {appointment.appointmentType !== 'in-person' && (
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <p className="text-gray-700">You'll receive a meeting link 30 minutes before the appointment</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={navigateToAppointments}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center"
          >
            <Calendar className="w-5 h-5 mr-2" />
            View My Appointments
          </button>
          <button
            onClick={navigateToDashboard}
            className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold flex items-center justify-center"
          >
            <User className="w-5 h-5 mr-2" />
            Back to Dashboard
          </button>
          <button
            onClick={() => navigate('/doctors')}
            className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold flex items-center justify-center"
          >
            <User className="w-5 h-5 mr-2" />
            Book Another Appointment
          </button>
        </div>

        {/* Auto-redirect notice */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <CheckCircle className="w-4 h-4 text-yellow-600 mr-2" />
            <span className="text-sm text-yellow-800">
              Your dashboard will automatically refresh when you return to see the new appointment
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentSuccess;