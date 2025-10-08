import React, { useState, useEffect } from 'react';
import { RefreshCw, Users, Stethoscope, Calendar, Settings, LogOut } from 'lucide-react';

interface AdminData {
  id: string;
  name: string;
  email: string;
  role: string;
}

const AdminDashboard: React.FC = () => {
  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    usersChange: '+0%',
    doctorsChange: '+0%',
    appointmentsChange: '+0%',
    revenueChange: '+0%'
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    // Load admin data from localStorage
    const loadAdminData = () => {
      try {
        const adminData = localStorage.getItem('adminData');
        if (adminData) {
          const parsedAdminData = JSON.parse(adminData);
          setAdmin({
            id: parsedAdminData._id || parsedAdminData.id,
            name: parsedAdminData.name,
            email: parsedAdminData.email,
            role: parsedAdminData.role || 'Admin'
          });
        } else {
          // Fallback to mock data if no data found
          const mockAdmin = {
            id: '1',
            name: 'Admin User',
            email: 'admin@healthcare.com',
            role: 'Admin'
          };
          setAdmin(mockAdmin);
        }
      } catch (error) {
        console.error('Error loading admin data:', error);
        // Fallback to mock data
        const mockAdmin = {
          id: '1',
          name: 'Admin User',
          email: 'admin@healthcare.com',
          role: 'Admin'
        };
        setAdmin(mockAdmin);
      }
    };

    loadAdminData();

    // Listen for admin login events to update data
    const handleLoginEvent = () => {
      loadAdminData();
    };

    window.addEventListener('adminLogin', handleLoginEvent);
    window.addEventListener('authChanged', handleLoginEvent);
    
    return () => {
      window.removeEventListener('adminLogin', handleLoginEvent);
      window.removeEventListener('authChanged', handleLoginEvent);
    };
  }, []);

  const handleLogout = () => {
    // Clear admin authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('adminData');
    
    // Dispatch logout event
    window.dispatchEvent(new Event('adminLogout'));
    
    // Redirect to home page
    window.location.href = '/';
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    setIsLoadingStats(true);
    try {
      const token = localStorage.getItem('token');
      
      // Mock data for now since we removed medical functionality
      setDashboardStats({
        totalUsers: 1250,
        totalDoctors: 45,
        totalAppointments: 3200,
        totalRevenue: 125000,
        usersChange: '+12%',
        doctorsChange: '+8%',
        appointmentsChange: '+15%',
        revenueChange: '+18%'
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Load dashboard stats when component mounts
  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Refresh stats
  const refreshDashboardStats = () => {
    fetchDashboardStats();
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-32 w-32 border-4 border-transparent border-t-white border-r-white mx-auto"></div>
            <div className="absolute inset-0 rounded-full h-32 w-32 border-4 border-transparent border-l-purple-400 border-b-purple-400 animate-pulse mx-auto"></div>
          </div>
          <p className="mt-6 text-white text-lg font-medium">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '🏠', color: 'from-blue-500 to-cyan-500' },
    { id: 'users', name: 'Users', icon: '👥', color: 'from-green-500 to-emerald-500' },
    { id: 'doctors', name: 'Doctors', icon: '👨‍⚕️', color: 'from-purple-500 to-pink-500' },
    { id: 'appointments', name: 'Appointments', icon: '📅', color: 'from-orange-500 to-red-500' },
    { id: 'reports', name: 'Reports', icon: '📊', color: 'from-indigo-500 to-blue-500' },
    { id: 'settings', name: 'Settings', icon: '⚙️', color: 'from-gray-500 to-slate-500' },
  ];

  const statsCards = [
    { 
      title: 'Total Users', 
      value: isLoadingStats ? '...' : dashboardStats.totalUsers.toLocaleString(), 
      change: dashboardStats.usersChange, 
      icon: <Users className="w-6 h-6" />, 
      color: 'from-blue-500 to-cyan-400', 
      bgColor: 'bg-blue-50' 
    },
    { 
      title: 'Total Doctors', 
      value: isLoadingStats ? '...' : dashboardStats.totalDoctors.toLocaleString(), 
      change: dashboardStats.doctorsChange, 
      icon: <Stethoscope className="w-6 h-6" />, 
      color: 'from-green-500 to-emerald-400', 
      bgColor: 'bg-green-50' 
    },
    { 
      title: 'Total Appointments', 
      value: isLoadingStats ? '...' : dashboardStats.totalAppointments.toLocaleString(), 
      change: dashboardStats.appointmentsChange, 
      icon: <Calendar className="w-6 h-6" />, 
      color: 'from-purple-500 to-pink-400', 
      bgColor: 'bg-purple-50' 
    },
    { 
      title: 'Total Revenue', 
      value: isLoadingStats ? '...' : `₹${dashboardStats.totalRevenue.toLocaleString()}`, 
      change: dashboardStats.revenueChange, 
      icon: '💰', 
      color: 'from-orange-500 to-red-400', 
      bgColor: 'bg-orange-50' 
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-20 bg-gradient-to-r from-blue-600 to-purple-600">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <h1 className="ml-3 text-xl font-bold text-white">Healthcare</h1>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSectionChange(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-200 group ${
                  activeSection === item.id
                    ? 'bg-gradient-to-r ' + item.color + ' text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className="text-xl mr-3">{item.icon}</span>
                <span className="font-medium">{item.name}</span>
                {activeSection === item.id && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>
                )}
              </button>
            ))}
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">{admin.name.charAt(0)}</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{admin.name}</p>
                <p className="text-xs text-gray-500">{admin.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="ml-4 text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                {activeSection === 'dashboard' 
                  ? `Dashboard Overview - ${admin.name}` 
                  : `${menuItems.find(item => item.id === activeSection)?.name} Overview`
                }
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={refreshDashboardStats}
                disabled={isLoadingStats}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingStats ? 'animate-spin' : ''}`} />
                <span className="text-sm font-medium">Refresh</span>
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6">
          {activeSection === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-black bg-opacity-10"></div>
                <div className="relative z-10">
                  <h1 className="text-3xl font-bold mb-2">Welcome back, {admin.name}! 👋</h1>
                  <p className="text-blue-100 text-lg">Here's what's happening with your healthcare platform today.</p>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-white bg-opacity-10 rounded-full transform translate-x-32 -translate-y-32"></div>
                <div className="absolute right-0 bottom-0 w-32 h-32 bg-white bg-opacity-5 rounded-full transform translate-x-16 translate-y-16"></div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {statsCards.map((card, index) => (
                  <div key={index} className={`${card.bgColor} rounded-2xl p-6 relative overflow-hidden group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                        <p className={`text-3xl font-bold text-gray-900 ${isLoadingStats ? 'animate-pulse' : ''}`}>
                          {card.value}
                        </p>
                        <p className="text-sm text-green-600 font-medium">{card.change} from last month</p>
                      </div>
                      <div className={`w-16 h-16 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        {isLoadingStats ? (
                          <RefreshCw className="w-6 h-6 animate-spin" />
                        ) : (
                          card.icon
                        )}
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-50"></div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { icon: '👥', title: 'Manage Users', description: 'View and manage user accounts', color: 'from-green-500 to-emerald-500', section: 'users' },
                    { icon: '👨‍⚕️', title: 'Manage Doctors', description: 'View and manage doctor profiles', color: 'from-blue-500 to-cyan-500', section: 'doctors' },
                    { icon: '📅', title: 'View Appointments', description: 'Check appointments and schedules', color: 'from-purple-500 to-pink-500', section: 'appointments' }
                  ].map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleSectionChange(action.section)}
                      className="group p-6 border-2 border-gray-200 rounded-2xl hover:border-transparent hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                      <div className="relative z-10">
                        <div className={`w-16 h-16 bg-gradient-to-br ${action.color} rounded-2xl flex items-center justify-center text-2xl mb-4 mx-auto group-hover:scale-110 transition-transform duration-300`}>
                          {action.icon}
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-2">{action.title}</h4>
                        <p className="text-gray-600">{action.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'users' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">User Management</h3>
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">User management functionality will be implemented here.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'doctors' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Doctor Management</h3>
                <div className="text-center py-12">
                  <Stethoscope className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">Doctor management functionality will be implemented here.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'appointments' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Appointment Management</h3>
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">Appointment management functionality will be implemented here.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'reports' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Reports & Analytics</h3>
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center text-2xl text-white mx-auto mb-4">
                    📊
                  </div>
                  <p className="text-gray-600 text-lg">Reports and analytics functionality will be implemented here.</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="space-y-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Settings</h3>
                <div className="space-y-8">
                  {/* Admin Information */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">Admin Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { label: 'Name', value: admin.name, icon: '👤' },
                        { label: 'Email', value: admin.email, icon: '📧' },
                        { label: 'Role', value: admin.role, icon: '👔' }
                      ].map((field, index) => (
                        <div key={index} className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
                            {field.icon}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">{field.label}</p>
                            <p className="text-lg font-bold text-gray-900">{field.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Settings */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-4">System Settings</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { icon: '🔒', title: 'Change Password', description: 'Update your account password', color: 'from-red-500 to-pink-500' },
                        { icon: '🔔', title: 'Notifications', description: 'Manage notification preferences', color: 'from-blue-500 to-cyan-500' }
                      ].map((setting, index) => (
                        <button key={index} className="group p-6 bg-gray-50 hover:bg-white border border-gray-200 hover:border-transparent rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left">
                          <div className={`w-12 h-12 bg-gradient-to-br ${setting.color} rounded-xl flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                            {setting.icon}
                          </div>
                          <p className="text-lg font-bold text-gray-900 mb-1">{setting.title}</p>
                          <p className="text-sm text-gray-600">{setting.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;