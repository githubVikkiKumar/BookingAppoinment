import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

interface DashboardStats {
  totalUsers: number;
  totalDoctors: number;
  totalAppointments: number;
  totalRevenue: number;
  usersChange: string;
  doctorsChange: string;
  appointmentsChange: string;
  revenueChange: string;
  recentAppointments: any[];
  appointmentsTrend: any[];
  revenueTrend: any[];
}

const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    usersChange: '0%',
    doctorsChange: '0%',
    appointmentsChange: '0%',
    revenueChange: '0%',
    recentAppointments: [],
    appointmentsTrend: [],
    revenueTrend: []
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchDashboardStats = async () => {
    try {
      console.log('🔍 Fetching dashboard statistics...');
      
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        setLoading(false);
        return;
      }

      console.log('🔍 Token found, making API request...');
      
      const response = await fetch('http://localhost:5000/api/admin/dashboard/stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Dashboard stats fetched:', data);
        console.log('✅ Stats data:', data.data);
        
        if (data.success && data.data) {
          console.log('💰 Revenue before update:', stats.totalRevenue);
          setStats(data.data);
          setLastUpdate(new Date());
          console.log('✅ Stats updated in state');
          console.log('💰 Revenue after update:', data.data.totalRevenue);
        } else {
          console.error('❌ Invalid response format:', data);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch dashboard stats:', response.status, errorText);
      }
    } catch (error) {
      console.error('❌ Error fetching dashboard stats:', error);
      console.error('❌ Error details:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
    
    // Set up auto-refresh every 10 seconds for better real-time updates
    const interval = setInterval(fetchDashboardStats, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardStats();
  };
  return (
    <div className="space-y-6">
      {/* Header with refresh button */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-500">
              Auto-updating • Last updated: {lastUpdate.toLocaleTimeString()}
            </span>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              loading
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                <span>Refreshing...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>🔄</span>
                <span>Refresh Now</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Users</h3>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : stats.totalUsers.toLocaleString()}
          </p>
          <p className={`text-sm mt-1 ${
            stats.usersChange.startsWith('+') ? 'text-green-600' : 
            stats.usersChange.startsWith('-') ? 'text-red-600' : 'text-gray-600'
          }`}>
            {stats.usersChange} from last month
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Doctors</h3>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : stats.totalDoctors.toLocaleString()}
          </p>
          <p className={`text-sm mt-1 ${
            stats.doctorsChange.startsWith('+') ? 'text-green-600' : 
            stats.doctorsChange.startsWith('-') ? 'text-red-600' : 'text-gray-600'
          }`}>
            {stats.doctorsChange} from last month
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Appointments</h3>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : stats.totalAppointments.toLocaleString()}
          </p>
          <p className={`text-sm mt-1 ${
            stats.appointmentsChange.startsWith('+') ? 'text-green-600' : 
            stats.appointmentsChange.startsWith('-') ? 'text-red-600' : 'text-gray-600'
          }`}>
            {stats.appointmentsChange} from last month
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 relative">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
            {stats.totalRevenue > 0 && (
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-600">Live</span>
              </div>
            )}
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : `₹${stats.totalRevenue.toLocaleString()}`}
          </p>
          <p className={`text-sm mt-1 ${
            stats.revenueChange.startsWith('+') ? 'text-green-600' : 
            stats.revenueChange.startsWith('-') ? 'text-red-600' : 'text-gray-600'
          }`}>
            {stats.revenueChange} from last month
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointments Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.appointmentsTrend.length > 0 ? stats.appointmentsTrend : [
              { name: "Week 1", appointments: 0 },
              { name: "Week 2", appointments: 0 },
              { name: "Week 3", appointments: 0 },
              { name: "Week 4", appointments: 0 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="appointments" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.revenueTrend.length > 0 ? stats.revenueTrend : [
              { name: "Week 1", revenue: 0 },
              { name: "Week 2", revenue: 0 },
              { name: "Week 3", revenue: 0 },
              { name: "Week 4", revenue: 0 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Appointments Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Appointments</h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      Loading appointments...
                    </td>
                  </tr>
                ) : stats.recentAppointments.length > 0 ? (
                  stats.recentAppointments.map((appointment) => (
                    <tr key={appointment._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {appointment.userId?.name || 'Unknown User'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {appointment.doctorId?.name || 'Unknown Doctor'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {appointment.appointmentTime || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          appointment.appointmentStatus === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.appointmentStatus === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                          appointment.appointmentStatus === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {appointment.appointmentStatus || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          appointment.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                          appointment.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {appointment.paymentStatus || 'Unknown'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      No recent appointments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
