import React, { useState, useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import DashboardOverview from "../components/DashboardOverview";
import PatientRecords from "../components/PatientRecords";
import Appointments from "../components/Appointments";
import Prescriptions from "../components/Prescriptions";
import Notifications from "../components/Notifications";
import VideoMeetings from "../components/VideoMeetings";
import Calls from "../components/Calls";
import Settings from "../components/Setting";
import PaymentDetails from "../components/PaymentDetails";
import PaymentOverview from "../components/admin/PaymentOverview";
import Profile from "../components/Profile";
import DoctorDescription from "../components/DoctorDescription";
import RatingDisplay from "../components/RatingDisplay";
import DoctorSettings from "../components/DoctorSettings";
import DoctorNavbar from "../components/DoctorNavbar";
import { AppContext } from "../context/AppContext";

const DoctorDashboard: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [doctor, setDoctor] = useState({ name: "", email: "", phone: "", _id: "", id: "" });
  const [showDoctorSettings, setShowDoctorSettings] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    prescriptionUpdates: true,
    paymentNotifications: true,
    doctorUpdates: true
  });
  const [realTimeNotifications, setRealTimeNotifications] = useState<any[]>([]);
  const context = useContext(AppContext);
  if (!context) return null;
  const location = useLocation();

  useEffect(() => {
    try {
      const storedDoctor = JSON.parse(localStorage.getItem("doctorData") || "{}");
      console.log('🔍 Stored doctor data:', storedDoctor);
      
      if (storedDoctor && (storedDoctor._id || storedDoctor.id)) {
        setDoctor(storedDoctor);
        const doctorId = storedDoctor._id || storedDoctor.id;
        console.log('🔔 Loading notifications for doctor ID:', doctorId);
        
        // Add delay to ensure context is ready
        setTimeout(() => {
          if (context && context.loadNotificationsForDoctor) {
            context.loadNotificationsForDoctor(doctorId);
          } else {
            console.log('⚠️ Context not ready, retrying...');
            setTimeout(() => {
              if (context && context.loadNotificationsForDoctor) {
                context.loadNotificationsForDoctor(doctorId);
              }
            }, 1000);
          }
        }, 100);
      } else {
        console.log('⚠️ No valid doctor data found in localStorage');
      }
    } catch (error) {
      console.error('❌ Error loading doctor data:', error);
    }
  }, [context]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveSection(tab);
    }
  }, [location.search]);

  // Load notification settings
  const loadNotificationSettings = () => {
    console.log('Loading notification settings...');
    const globalSettings = JSON.parse(localStorage.getItem('globalNotificationSettings') || '{}');
    const doctorSettings = JSON.parse(localStorage.getItem('doctorSettings') || '{}');
    
    if (doctorSettings.notifications) {
      console.log('Loading from doctorSettings:', doctorSettings.notifications);
      setNotificationSettings(doctorSettings.notifications);
    } else if (Object.keys(globalSettings).length > 0) {
      console.log('Loading from globalSettings:', globalSettings);
      setNotificationSettings(prev => ({ ...prev, ...globalSettings }));
    }
  };

  useEffect(() => {
    loadNotificationSettings();
  }, []);

  // Listen for settings changes from DoctorSettings modal
  useEffect(() => {
    const handleDoctorSettingsChange = (event: CustomEvent) => {
      console.log('Doctor settings changed event received:', event.detail);
      const { settings } = event.detail;
      if (settings && settings.notifications) {
        console.log('Updating notification settings from modal:', settings.notifications);
        setNotificationSettings(settings.notifications);
      }
    };

    window.addEventListener('doctorSettingsChanged', handleDoctorSettingsChange as EventListener);
    
    return () => {
      window.removeEventListener('doctorSettingsChanged', handleDoctorSettingsChange as EventListener);
    };
  }, []);

  // Event listeners for real-time notifications
  useEffect(() => {
    const handleNotificationSettingsChange = (event: CustomEvent) => {
      const { setting, enabled } = event.detail;
      setNotificationSettings(prev => ({
        ...prev,
        [setting]: enabled
      }));
      
      // Show real-time notification about setting change
      if (enabled) {
        addRealTimeNotification(`Notification: ${setting.replace(/([A-Z])/g, ' $1').trim()} enabled`, 'success');
      } else {
        addRealTimeNotification(`Notification: ${setting.replace(/([A-Z])/g, ' $1').trim()} disabled`, 'info');
      }
    };

    // Listen for new appointment bookings
    const handleNewAppointment = (event: CustomEvent) => {
      console.log('🔔 New appointment booking received:', event.detail);
      const { patientName, appointmentDate, appointmentTime } = event.detail;
      addRealTimeNotification(`New appointment booked by ${patientName} on ${appointmentDate} at ${appointmentTime}`, 'info');
      
      // Refresh notifications from server
      const doctorId = doctor._id || doctor.id;
      if (doctorId) {
        context.loadNotificationsForDoctor(doctorId);
      }
    };

    // Listen for localStorage changes (cross-tab communication)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'newAppointment' || e.key === 'refreshNotifications') {
        console.log('🔔 Appointment booking detected via localStorage');
        const doctorId = doctor._id || doctor.id;
        if (doctorId) {
          context.loadNotificationsForDoctor(doctorId);
        }
      }
    };

    const handlePrivacySettingsChange = (event: CustomEvent) => {
      const { setting, enabled } = event.detail;
      addRealTimeNotification(`Privacy: ${setting.replace(/([A-Z])/g, ' $1').trim()} ${enabled ? 'enabled' : 'disabled'}`, enabled ? 'success' : 'info');
    };

    const handleSecuritySettingsChange = (event: CustomEvent) => {
      const { setting, enabled } = event.detail;
      addRealTimeNotification(`Security: ${setting.replace(/([A-Z])/g, ' $1').trim()} ${enabled ? 'enabled' : 'disabled'}`, enabled ? 'success' : 'info');
    };

    window.addEventListener('notificationSettingsChanged', handleNotificationSettingsChange as EventListener);
    window.addEventListener('privacySettingsChanged', handlePrivacySettingsChange as EventListener);
    window.addEventListener('securitySettingsChanged', handleSecuritySettingsChange as EventListener);
    window.addEventListener('newAppointment', handleNewAppointment as EventListener);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('notificationSettingsChanged', handleNotificationSettingsChange as EventListener);
      window.removeEventListener('privacySettingsChanged', handlePrivacySettingsChange as EventListener);
      window.removeEventListener('securitySettingsChanged', handleSecuritySettingsChange as EventListener);
      window.removeEventListener('newAppointment', handleNewAppointment as EventListener);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Add real-time notification
  const addRealTimeNotification = (message: string, type: 'success' | 'info' | 'warning' | 'error') => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toISOString()
    };
    
    setRealTimeNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setRealTimeNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardOverview />;
      case "patients":
        return <PatientRecords />;
      case "appointments":
        return <Appointments />;
      case "prescriptions":
        return <Prescriptions />;
      case "notifications":
        return <Notifications />;
      case "video-meetings":
        return <VideoMeetings />;
      case "calls":
        return <Calls />;
      case "profile":
        return <Profile />;
      case "doctor-description":
        return <DoctorDescription />;
      case "settings":
        return <Settings />;
      case "payment-details":
        return <PaymentDetails />;
      case "payment-overview":
        return <PaymentOverview />;
      case "ratings":
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Patient Ratings & Reviews</h2>
              <RatingDisplay 
                doctorId={doctor._id || doctor.id || ''} 
                showReviews={true}
                maxReviews={10}
              />
            </div>
          </div>
        );
      case "doctor-settings":
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Doctor Settings</h2>
                <button
                  onClick={() => setShowDoctorSettings(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Open Settings</span>
                </button>
              </div>
              <div className="text-gray-600 mb-6">
                <p>Manage your doctor profile, clinic information, and account settings.</p>
                <p className="mt-2">Click "Open Settings" to configure your profile details.</p>
              </div>
              
              {/* Current Notification Settings Display */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Current Notification Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Email Notifications</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.emailNotifications 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.emailNotifications ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">SMS Notifications</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.smsNotifications 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.smsNotifications ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Appointment Reminders</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.appointmentReminders 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.appointmentReminders ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Prescription Updates</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.prescriptionUpdates 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.prescriptionUpdates ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Payment Notifications</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.paymentNotifications 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.paymentNotifications ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Doctor Updates</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        notificationSettings.doctorUpdates 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {notificationSettings.doctorUpdates ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Settings are updated in real-time. Click "Open Settings" to modify.
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <DoctorNavbar 
          onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />
        <main className="flex-1 overflow-y-auto">
          {activeSection === "profile" ||
          activeSection === "doctor-description" ||
          activeSection === "settings" ? (
            renderSection()
          ) : (
            <div className="p-4 md:p-6">{renderSection()}</div>
          )}
        </main>
      </div>

      {/* Doctor Settings Modal */}
      {showDoctorSettings && (
        <DoctorSettings onClose={() => {
          setShowDoctorSettings(false);
          // Reload settings when modal is closed
          loadNotificationSettings();
        }} />
      )}

      {/* Real-time Notifications */}
      {realTimeNotifications.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {realTimeNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 ${
                notification.type === 'success' ? 'bg-green-500 text-white' :
                notification.type === 'info' ? 'bg-blue-500 text-white' :
                notification.type === 'warning' ? 'bg-yellow-500 text-white' :
                'bg-red-500 text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="font-medium">{notification.message}</span>
              </div>
              <div className="text-xs opacity-75 mt-1">
                {new Date(notification.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;