import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

const VideoRoom: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const [searchParams] = useSearchParams();
  const patientName = searchParams.get('patient') || 'Patient';
  const navigate = useNavigate();
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [meetingInfo, setMeetingInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDoctor, setIsDoctor] = useState(false);

  // Fetch meeting info and setup video
  useEffect(() => {
    const initializeMeeting = async () => {
      try {
        setLoading(true);
        
        // Check if user is a doctor (has token)
        const token = localStorage.getItem('token');
        const doctorData = localStorage.getItem('doctorData');
        const isDoctorUser = !!(token && doctorData);
        setIsDoctor(isDoctorUser);

        // Fetch meeting info
        let meetingData;
        console.log('🔍 Fetching meeting info for roomId:', roomId);
        console.log('🔍 Is doctor user:', isDoctorUser);
        
        if (isDoctorUser) {
          // Doctor: Use authenticated endpoint
          console.log('🔍 Using authenticated endpoint for doctor');
          const response = await fetch(`http://localhost:5000/api/meetings/${roomId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          console.log('🔍 Doctor endpoint response status:', response.status);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const data = await response.json();
          console.log('🔍 Doctor endpoint response data:', data);
          
          if (data.success) {
            meetingData = data.data;
          } else {
            throw new Error(data.message || 'Meeting not found');
          }
        } else {
          // Patient: Use public endpoint
          console.log('🔍 Using public endpoint for patient');
          const response = await fetch(`http://localhost:5000/api/meetings/public/${roomId}`);
          
          console.log('🔍 Patient endpoint response status:', response.status);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const data = await response.json();
          console.log('🔍 Patient endpoint response data:', data);
          
          if (data.success) {
            meetingData = data.data;
          } else {
            throw new Error(data.message || 'Meeting not found');
          }
        }

        setMeetingInfo(meetingData);
        setLoading(false);

        // Update meeting status if doctor
        if (isDoctorUser) {
          await fetch(`http://localhost:5000/api/meetings/${roomId}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'started' })
          });
          console.log('✅ Meeting status updated to: started');
        }

        // Start camera and microphone
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setMediaStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

      } catch (err: any) {
        console.error('❌ Error initializing meeting:', err);
        setError(err.message || 'Failed to join meeting. Please check the meeting link.');
        setLoading(false);
      }
    };

    initializeMeeting();
    
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
      }
      
      // Update status to ended if doctor
      if (isDoctor) {
        const token = localStorage.getItem('token');
        if (token) {
          fetch(`http://localhost:5000/api/meetings/${roomId}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: 'ended' })
          }).catch(err => console.error('Error updating status:', err));
        }
      }
    };
  }, [roomId]);

  const toggleMute = () => {
    if (!mediaStream) return;
    mediaStream.getAudioTracks().forEach(t => (t.enabled = !t.enabled));
    setMuted(prev => !prev);
  };

  const toggleCamera = () => {
    if (!mediaStream) return;
    mediaStream.getVideoTracks().forEach(t => (t.enabled = !t.enabled));
    setCameraOff(prev => !prev);
  };

  const endCall = async () => {
    // Update meeting status to ended if doctor
    if (isDoctor) {
      try {
        const token = localStorage.getItem('token') || '';
        await fetch(`http://localhost:5000/api/meetings/${roomId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'ended' })
        });
        console.log('✅ Meeting ended');
      } catch (error) {
        console.error('❌ Error ending meeting:', error);
      }
    }
    
    // Stop media streams
    if (mediaStream) {
      mediaStream.getTracks().forEach(t => t.stop());
    }
    
    // Navigate back
    if (isDoctor) {
      navigate('/doctor-dashboard?tab=video-meetings');
    } else {
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Joining meeting...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md">
          <div className="text-center mb-4">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Unable to Join Meeting</h2>
            <p className="text-gray-600 mb-4">{error}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b p-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            🎥 Video Consultation
          </h1>
          <p className="text-sm text-gray-500">Meeting ID: {roomId}</p>
          {meetingInfo && (
            <div className="text-xs text-gray-400">
              <span>Doctor: {meetingInfo.doctorName}</span> • 
              <span> Patient: {meetingInfo.patientName}</span>
            </div>
          )}
          {!isDoctor && (
            <p className="text-xs text-green-600 mt-1">✓ Joined as Patient</p>
          )}
        </div>
        <button onClick={endCall} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition">
          {isDoctor ? 'End Call' : 'Leave Meeting'}
        </button>
      </div>

      <div className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-black rounded-xl overflow-hidden flex items-center justify-center">
          <video ref={localVideoRef} autoPlay playsInline className={`w-full h-full object-cover ${cameraOff ? 'opacity-25' : ''}`}/>
        </div>
        <div className="bg-white rounded-xl shadow p-4 flex flex-col">
          <h2 className="font-semibold text-gray-800 mb-2">Controls</h2>
          <div className="flex gap-2 mb-4">
            <button 
              onClick={toggleMute} 
              className={`px-4 py-2 rounded transition ${
                muted ? 'bg-red-600 text-white' : 'bg-gray-800 text-white'
              }`}
            >
              {muted ? '🔇 Unmute' : '🔊 Mute'}
            </button>
            <button 
              onClick={toggleCamera} 
              className={`px-4 py-2 rounded transition ${
                cameraOff ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-800'
              }`}
            >
              {cameraOff ? '📹 Camera On' : '📷 Camera Off'}
            </button>
          </div>
          
          {meetingInfo && (
            <div className="bg-blue-50 p-3 rounded-lg mb-3">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Meeting Info</h3>
              <div className="text-xs space-y-1 text-gray-600">
                <p><strong>Doctor:</strong> {meetingInfo.doctorName}</p>
                <p><strong>Patient:</strong> {meetingInfo.patientName}</p>
                <p><strong>Status:</strong> <span className="text-green-600 font-semibold">{meetingInfo.status}</span></p>
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-3">
            {isDoctor 
              ? '👨‍⚕️ You joined as Doctor' 
              : '🧑‍⚕️ You joined as Patient'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            This is a demo room. For production, integrate WebRTC signaling server for peer-to-peer calls.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoRoom;


