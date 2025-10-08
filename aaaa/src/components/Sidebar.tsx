import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeSection, setActiveSection }) => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { notifications } = context;

  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'patients', label: 'Patient Records' },
    { id: 'appointments', label: 'Appointments' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'notifications', label: 'Notifications', badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'video-meetings', label: 'Video Meetings' },
    { id: 'calls', label: 'Calls' },
    { id: 'profile', label: 'Profile' },
    { id: 'doctor-description', label: 'Doctor Description' },
    { id: 'ratings', label: 'Ratings & Reviews' },
    { id: 'doctor-settings', label: 'Doctor Settings' },
    { id: 'settings', label: 'Edit Profile' },
     { id: 'payment-details', label: 'Payment Details' },
     { id: 'payment-overview', label: 'Payment Overview' },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={onClose}></div>}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:w-64 flex flex-col`}>
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold text-blue-600">Doctor Dashboard</h2>
        </div>
        <nav className="flex-1 p-4">
          <ul>
            {navItems.map(item => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setActiveSection(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center p-2 rounded-lg hover:bg-blue-100 transition-colors ${activeSection === item.id ? 'bg-blue-100 text-blue-600 font-semibold' : 'text-gray-700'}`}
                >
                  {item.label}
                  {item.badge && (
                    <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">{item.badge}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;