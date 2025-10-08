import React, { useContext, useMemo, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const VideoMeetings: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { patients, selectedPatientId } = context;
  const navigate = useNavigate();
  const [loadingPatientId, setLoadingPatientId] = useState<string | null>(null);
  
  const visiblePatients = useMemo(() => {
    if (selectedPatientId) return patients.filter(p => p.id === selectedPatientId);
    return patients;
  }, [patients, selectedPatientId]);

  const startVideoCall = async (patient: any) => {
    setLoadingPatientId(patient.id);
    try {
      const token = localStorage.getItem('token') || '';
      const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
      const doctorId = doctorData?._id || doctorData?.id;

      console.log('🔍 Debug Info:', {
        token: token ? 'Present' : 'Missing',
        doctorId: doctorId || 'Missing',
        patientEmail: patient.email || 'Missing',
        patientName: patient.name || 'Missing'
      });

      // Validate patient email
      if (!patient.email) {
        alert('Patient email is required to send meeting invitation. Please ensure patient has an email address.');
        setLoadingPatientId(null);
        return;
      }

      // Validate doctor login
      if (!token || !doctorId) {
        alert('Please login as a doctor to create video meetings.');
        setLoadingPatientId(null);
        return;
      }

      // Create meeting and send email
      const response = await fetch('http://localhost:5000/api/meetings/create', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          patientName: patient.name,
          patientEmail: patient.email,
          patientId: patient.id
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('🔍 Meeting creation response:', data);
      
      if (data.success) {
        console.log('✅ Meeting created successfully!');
        console.log('✅ Meeting ID:', data.data.meetingId);
        console.log('✅ Room URL:', data.data.roomUrl);
        console.log('✅ Email sent to patient:', patient.email);
        console.log('✅ Email sent status:', data.data.emailSent);
        
        // Log video event
        if (doctorId) {
          try {
            await fetch(`http://localhost:5000/api/medical/${doctorId}/video-event`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ patientName: patient.name, event: 'started' })
            });
            console.log('✅ Video event logged');
          } catch (error) {
            console.log('⚠️ Video event logging failed:', error);
          }
        }

        // Navigate to video room
        const videoRoomUrl = `/video-room/${data.data.meetingId}?patient=${encodeURIComponent(patient.name)}`;
        console.log('🔍 Navigating to video room:', videoRoomUrl);
        navigate(videoRoomUrl);
      } else {
        console.error('❌ Meeting creation failed:', data);
        throw new Error(data.message || 'Failed to create meeting');
      }
    } catch (error: any) {
      console.error('❌ Error creating meeting:', error);
      
      // Show specific error message
      let errorMessage = 'Failed to create video meeting. Please try again.';
      
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        errorMessage = 'Please login again. Your session has expired.';
      } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
        errorMessage = 'Access denied. Only doctors can create meetings.';
      } else if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check your internet connection.';
      } else if (error.message.includes('Invalid email')) {
        errorMessage = 'Please provide a valid email address for the patient.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setLoadingPatientId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Video Meetings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiblePatients.map(patient => (
          <div key={patient.id} className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800">{patient.name}</h3>
            {patient.age && <p className="text-sm text-gray-600">Age: {patient.age}</p>}
            {patient.email && <p className="text-xs text-gray-500">Email: {patient.email}</p>}
            {patient.phone && <p className="text-xs text-gray-500">Phone: {patient.phone}</p>}
            {!patient.email && (
              <p className="text-xs text-red-500 mt-1">⚠️ Email required for video calls</p>
            )}
            <button
              onClick={() => startVideoCall(patient)}
              disabled={loadingPatientId === patient.id || !patient.email}
              className={`mt-2 px-4 py-2 rounded-md transition ${
                loadingPatientId === patient.id || !patient.email
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {loadingPatientId === patient.id ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                'Start Video Call'
              )}
            </button>
          </div>
        ))}
      </div>
      {visiblePatients.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No patients available for video meetings.</p>
          <p className="text-sm mt-2">Patients will appear here once they book appointments.</p>
        </div>
      )}
    </div>
  );
};
export default VideoMeetings;
