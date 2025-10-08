import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PatientNavbar from './PatientNavbar';
import Overview from './Overview';
import MyPrescriptions from './MyPrescriptions';
import MyAppointments from './MyAppointments';
import MyProfile from './MyProfile';
import Settings from './Settings';
import RatingModal from './RatingModal';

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
  id?: string;
  name: string;
  email: string;
  phone?: string;
}

const PatientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('overview');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  
  // Rating state
  const [ratingModal, setRatingModal] = useState<{
    isOpen: boolean;
    doctorId: string;
    appointmentId: string;
    doctorName: string;
  }>({
    isOpen: false,
    doctorId: '',
    appointmentId: '',
    doctorName: ''
  });

  useEffect(() => {
    const initializeData = async () => {
      await checkAuthentication();
      await Promise.all([
        fetchPrescriptions(),
        fetchAppointments(),
        fetchDoctors(),
      ]);
      setLoading(false);
    };
    
    initializeData();
    
    // Check URL parameters for section navigation
    const urlParams = new URLSearchParams(location.search);
    const section = urlParams.get('section');
    if (section === 'appointments') {
      setActiveSection('appointments');
      // Clean up URL parameter
      navigate(location.pathname, { replace: true });
    }
    
    // Check state for section navigation (from AppointmentSuccess)
    if (location.state?.activeSection) {
      setActiveSection(location.state.activeSection);
      // Clean up state
      navigate(location.pathname, { replace: true, state: {} });
    }
    
    // Auto refresh removed - data will only refresh on manual refresh or page load
  }, [location.search, navigate, location.pathname]);

  // Handle appointment data passed from booking success
  useEffect(() => {
    if (location.state?.appointment) {
      console.log('New appointment received from booking:', location.state.appointment);
      const newAppointment = location.state.appointment;
      
      // Add the new appointment to the list
      setAppointments(prev => [newAppointment, ...prev]);
      setLastUpdateTime(new Date());
      
      // Clear the state to prevent re-adding
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Listen for appointment booking events (when user returns from booking)
  // Auto refresh listeners removed - data will only refresh on manual refresh or page load

  const checkAuthentication = async () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    
    if (!token || !userData) {
      navigate('/');
      return;
    }

    try {
      const parsedUserData = JSON.parse(userData);
      console.log('Current user data:', parsedUserData);
      setUser(parsedUserData);
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/');
    }
  };

  const fetchPrescriptions = async () => {
    try {
      setPrescriptionsLoading(true);
      const token = localStorage.getItem('token') || '';
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      
      console.log('🔍 Fetching prescriptions for user:', userData);
      console.log('🔍 User email from localStorage:', userData.email);
      console.log('🔍 User email type:', typeof userData.email);
      console.log('🔍 User email length:', userData.email?.length);
      
      if (!userData.email) {
        console.error('No user email found');
        return;
      }

      const url = `http://localhost:5000/api/prescriptions/patient/${encodeURIComponent(userData.email.toLowerCase().trim())}`;
      console.log('🔍 Fetching from URL:', url);
      console.log('🔍 Email being searched:', userData.email.toLowerCase().trim());
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('🔍 Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Prescriptions data received:', data);
        console.log('✅ Prescriptions count:', data.prescriptions?.length || 0);
        console.log('✅ Prescriptions details:', data.prescriptions);
        setPrescriptions(data.prescriptions || []);
        setLastUpdateTime(new Date());
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch prescriptions:', errorText);
        
        // Set empty array on error to prevent undefined state
        setPrescriptions([]);
        
        // Show user-friendly error message
        if (response.status === 401) {
          console.error('❌ Authentication failed - redirecting to login');
          localStorage.removeItem('token');
          localStorage.removeItem('userData');
          navigate('/login');
        } else if (response.status === 403) {
          console.error('❌ Access denied - email mismatch');
          console.error('❌ This might be due to email case sensitivity');
          setPrescriptions([]);
        } else if (response.status === 404) {
          console.log('ℹ️ No prescriptions found for this user');
          setPrescriptions([]);
        } else {
          console.error('❌ Server error:', response.status);
          setPrescriptions([]);
        }
      }
    } catch (error) {
      console.error('❌ Error fetching prescriptions:', error);
      setPrescriptions([]);
      
      // Check if it's a network error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error('❌ Network error - server might be down');
      }
    } finally {
      setPrescriptionsLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      setAppointmentsLoading(true);
      const token = localStorage.getItem('token') || '';
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      
      console.log('Fetching appointments for user:', userData);
      console.log('UserData keys:', Object.keys(userData));
      console.log('UserData values:', userData);
      
      // Handle both _id and id fields (backend returns 'id')
      const userId = userData._id || userData.id;
      console.log('Extracted userId:', userId);
      if (!userId) {
        console.error('No user ID found in userData:', userData);
        return;
      }

      const url = `http://localhost:5000/api/appointments/user/${userId}`;
      console.log('Fetching appointments from URL:', url);

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Appointments response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Appointments data received:', data);
        
        // Handle different possible response structures
        const appointmentsData = data.appointments || data || [];
        console.log('Processed appointments data:', appointmentsData);
        console.log('Number of appointments:', appointmentsData.length);
        
        // Debug each appointment's doctor data
        if (appointmentsData.length > 0) {
          console.log('=== APPOINTMENT DATA DEBUG ===');
          appointmentsData.forEach((apt: any, index: number) => {
            console.log(`Appointment ${index}:`, {
              _id: apt._id,
              doctorId: apt.doctorId,
              doctorIdType: typeof apt.doctorId,
              doctorIdIsObject: typeof apt.doctorId === 'object',
              doctorIdHasId: apt.doctorId && apt.doctorId._id ? 'YES' : 'NO',
              doctorName: apt.doctorName,
              appointmentDate: apt.appointmentDate,
              appointmentTime: apt.appointmentTime,
              appointmentStatus: apt.appointmentStatus,
              paymentStatus: apt.paymentStatus
            });
            if (typeof apt.doctorId === 'object' && apt.doctorId) {
              console.log(`Appointment ${index} populated doctor details:`, {
                _id: apt.doctorId._id,
                name: apt.doctorId.name,
                specialization: apt.doctorId.specialization,
                clinic_name: apt.doctorId.clinic_name
              });
            }
          });
          console.log('=== END APPOINTMENT DEBUG ===');
        }
        
        setAppointments(appointmentsData);
        setLastUpdateTime(new Date());

        // Show success notification if new appointment detected
        const currentCount = appointmentsData.length;
        const previousCount = appointments.length;
        if (currentCount > previousCount && previousCount > 0) {
          console.log('New appointment detected!');
          // You can add a toast notification here if needed
        }
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch appointments:', response.status, errorText);
        
        // Show user-friendly error message
        if (response.status === 403) {
          console.error('Access denied - user may not be authenticated properly');
          alert('Authentication error. Please log in again.');
        } else if (response.status === 404) {
          console.error('User not found or no appointments exist');
          setAppointments([]); // Set empty array for 404
          console.log('No appointments found for user - this is normal for new users');
        } else {
          console.error('Unexpected error fetching appointments:', response.status);
          alert(`Error fetching appointments: ${response.status}`);
        }
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setAppointmentsLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      console.log('Fetching doctors...');
      const response = await fetch('http://localhost:5000/api/doctors/all');
      if (response.ok) {
        const data = await response.json();
        console.log('Doctors data received:', data);
        console.log('Number of doctors:', data.length);
        
        // Debug first doctor to see structure
        if (data.length > 0) {
          console.log('First doctor structure:', data[0]);
          console.log('First doctor ID:', data[0]._id);
          console.log('First doctor name:', data[0].name);
          console.log('First doctor specialization:', data[0].specialization);
        }
        
        setDoctors(data);
      } else {
        console.error('Failed to fetch doctors:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };


  const handleRefresh = async () => {
    console.log('Manual refresh triggered');
    setAppointmentsLoading(true);
    setPrescriptionsLoading(true);
    
    await Promise.all([
      fetchPrescriptions(),
      fetchAppointments()
    ]);
    
    console.log('Manual refresh completed');
  };


  const handleUpdateProfile = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('userData', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('doctorData');
    localStorage.removeItem('medicalData');
    navigate('/');
  };

  // Rating functions
  const openRatingModal = (doctorId: string, appointmentId: string, doctorName: string) => {
    setRatingModal({
      isOpen: true,
      doctorId,
      appointmentId,
      doctorName
    });
  };

  const closeRatingModal = () => {
    setRatingModal({
      isOpen: false,
      doctorId: '',
      appointmentId: '',
      doctorName: ''
    });
  };

  const handleRatingSubmitted = () => {
    // Refresh appointments to show updated rating status
    fetchAppointments();
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800">Loading Dashboard...</h2>
          <p className="text-gray-600 mt-2">Please wait while we fetch your data</p>
        </div>
      </div>
    );
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <Overview
            user={user}
            prescriptions={prescriptions}
            appointments={appointments}
            prescriptionsLoading={prescriptionsLoading}
            appointmentsLoading={appointmentsLoading}
            onRefresh={handleRefresh}
            lastUpdateTime={lastUpdateTime}
          />
        );
      case 'prescriptions':
        return (
          <MyPrescriptions
            prescriptions={prescriptions}
            doctors={doctors}
            loading={prescriptionsLoading}
            lastUpdateTime={lastUpdateTime}
            onRefresh={fetchPrescriptions}
          />
        );
      case 'appointments':
        return (
          <MyAppointments
            appointments={appointments}
            doctors={doctors}
            loading={appointmentsLoading}
            lastUpdateTime={lastUpdateTime}
            onRefresh={fetchAppointments}
            onRateDoctor={openRatingModal}
          />
        );
      case 'profile':
        return (
          <MyProfile
            user={user}
            onUpdateProfile={handleUpdateProfile}
          />
        );
      case 'settings':
        return <Settings />;
      default:
        return (
          <Overview
            user={user}
            prescriptions={prescriptions}
            appointments={appointments}
            prescriptionsLoading={prescriptionsLoading}
            appointmentsLoading={appointmentsLoading}
            onRefresh={handleRefresh}
            lastUpdateTime={lastUpdateTime}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PatientNavbar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onLogout={handleLogout}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActiveSection()}
      </div>

      {/* Rating Modal */}
      <RatingModal
        isOpen={ratingModal.isOpen}
        onClose={closeRatingModal}
        doctorId={ratingModal.doctorId}
        appointmentId={ratingModal.appointmentId}
        doctorName={ratingModal.doctorName}
        onRatingSubmitted={handleRatingSubmitted}
      />
    </div>
  );
};

export default PatientDashboard;