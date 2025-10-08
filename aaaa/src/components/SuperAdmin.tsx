import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  Bell,
  Search,
  LogOut,
  Shield,
} from "lucide-react";

// Import all admin components
import DashboardOverview from './admin/DashboardOverview';
import UsersManagement from './admin/UsersManagement';
import DoctorsManagement from './admin/DoctorsManagement';
import AppointmentsManagement from './admin/AppointmentsManagement';
import PaymentsManagement from './admin/PaymentsManagement';
import ReportsAnalytics from './admin/ReportsAnalytics';
import SettingsManagement from './admin/SettingsManagement';

type Section =
  | "dashboard"
  | "users"
  | "doctors"
  | "appointments"
  | "payments"
  | "analytics"
  | "settings";

/* Sidebar Component */
const Sidebar = ({
  active,
  setActive,
}: {
  active: Section;
  setActive: (s: Section) => void;
}) => {
  const navigate = useNavigate();
  
  const menu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "text-blue-600" },
    { id: "users", label: "Users", icon: Users, color: "text-green-600" },
    { id: "doctors", label: "Doctors", icon: Stethoscope, color: "text-purple-600" },
    { id: "appointments", label: "Appointments", icon: CalendarDays, color: "text-orange-600" },
    { id: "payments", label: "Payments", icon: CreditCard, color: "text-yellow-600" },
    { id: "analytics", label: "Reports & Analytics", icon: BarChart3, color: "text-pink-600" },
    { id: "settings", label: "Settings", icon: Settings, color: "text-gray-600" },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminData');
    navigate('/');
  };

  return (
    <div className="w-64 bg-white h-screen shadow-lg flex flex-col fixed left-0 top-0">
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-purple-600 to-blue-600 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">SuperAdmin</span>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 flex flex-col justify-center">
        <div className="space-y-2">
          {menu.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id as Section)}
                className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-all duration-200 group ${
                  active === item.id
                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700 shadow-sm"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center">
                  <Icon className={`w-5 h-5 mr-3 ${active === item.id ? 'text-blue-600' : item.color}`} />
                  <span className="font-medium">{item.label}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  active === item.id 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                }`}>
                  {index + 1}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      
      {/* Logout Button */}
      <div className="p-4 border-t border-gray-200 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

/* Navbar Component */
const Navbar = ({ activeSection }: { activeSection: Section }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications] = useState([
    { id: 1, message: 'New doctor registration pending', time: '2 min ago', unread: true },
    { id: 2, message: 'Payment received from John Doe', time: '1 hour ago', unread: true },
    { id: 3, message: 'Appointment cancelled by Dr. Smith', time: '3 hours ago', unread: false },
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <div className="w-full flex items-center justify-between bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center">
        <h1 className="text-xl font-semibold text-gray-900 capitalize">
          {activeSection.replace('-', ' ')}
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button className="p-2 rounded-lg hover:bg-gray-100 relative">
            <Bell className="w-5 h-5 text-gray-500" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Profile */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">SA</span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Super Admin</p>
            <p className="text-xs text-gray-500">superadmin@medapp.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};


/* Main Component */
export const SuperAdmin: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<Section>("dashboard");

  // Check if user is authenticated as super admin
  useEffect(() => {
    const token = localStorage.getItem('token');
    const adminData = localStorage.getItem('adminData');
    
    if (!token || !adminData) {
      navigate('/');
      return;
    }

    try {
      const admin = JSON.parse(adminData);
      if (admin.role !== 'superadmin') {
        navigate('/');
        return;
      }
    } catch (error) {
      navigate('/');
      return;
    }
  }, [navigate]);

  return (
    <div className="h-screen bg-gray-100">
      <Sidebar active={activeSection} setActive={setActiveSection} />
      <div className="ml-64 flex flex-col h-screen">
        <Navbar activeSection={activeSection} />
        <div className="flex-1 p-6 overflow-y-auto">
          {activeSection === "dashboard" && <DashboardOverview />}
          {activeSection === "users" && <UsersManagement />}
          {activeSection === "doctors" && <DoctorsManagement />}
          {activeSection === "appointments" && <AppointmentsManagement />}
          {activeSection === "payments" && <PaymentsManagement />}
          {activeSection === "analytics" && <ReportsAnalytics />}
          {activeSection === "settings" && <SettingsManagement />}
        </div>
      </div>
    </div>
  );
};

export default SuperAdmin;
