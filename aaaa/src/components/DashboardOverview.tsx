import React, { useContext, useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import { AppContext } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

const DashboardOverview: React.FC = () => {
  const context = useContext(AppContext);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  if (!context) return null;
  const { patients, appointments, refreshData } = context;

  // Get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Calculate real-time statistics
  const totalPatients = patients.length;
  const todaysAppointments = appointments.filter(appt => appt.date === getCurrentDate()).length;
  const pendingRequests = appointments.filter(appt => 
    appt.status === 'scheduled'
  ).length;
  const completedAppointments = appointments.filter(appt => 
    appt.status === 'completed'
  ).length;

  // Filter appointments for today and all previous appointments
  const todayAppointmentsList = appointments
    .filter(appt => appt.date === getCurrentDate())
    .sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());

  // Show all appointments except today's (all historical data from database)
  const previousAppointmentsList = appointments
    .filter(appt => appt.date !== getCurrentDate())
    .sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());

  // Manual refresh function
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Update last updated time every time data changes
  useEffect(() => {
    setLastUpdated(new Date());
  }, [patients, appointments]);

  // Reusable appointment card component
  const AppointmentCard = ({ title, appointments, showCount = true }: { 
    title: string; 
    appointments: any[]; 
    showCount?: boolean;
  }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        {showCount && (
          <div className="text-sm text-gray-500">
            Showing {Math.min(appointments.length, 5)} of {appointments.length} appointments
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Patient</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Time</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.slice(0, 5).map(appt => (
              <tr key={appt.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-2 font-medium">{appt.patientName}</td>
                <td className="px-4 py-2">{new Date(appt.date).toLocaleDateString()}</td>
                <td className="px-4 py-2">{appt.time}</td>
                <td className="px-4 py-2"><StatusBadge status={appt.status} /></td>
                <td className="px-4 py-2">
                  {appt.status === 'scheduled' ? (
                    <button
                      onClick={() => context.updateAppointmentStatus(appt.id, 'confirmed')}
                      className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                    >
                      Confirm
                    </button>
                  ) : appt.status === 'confirmed' ? (
                    <button
                      onClick={() => context.updateAppointmentStatus(appt.id, 'completed')}
                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                    >
                      Complete
                    </button>
                  ) : (
                    <span className="text-xs text-gray-500">No action</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {title === "Today's Appointments" 
              ? "No appointments found for today." 
              : "No previous appointments found."
            }
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <div className="text-sm text-gray-500">
              Auto-updating • Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              isRefreshing
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {isRefreshing ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                <span>Refreshing...</span>
              </div>
            ) : (
              'Refresh'
            )}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Patients" value={totalPatients} color="border-blue-500" />
        <StatsCard title="Today's Appointments" value={todaysAppointments} color="border-green-500" />
        <StatsCard title="Pending Requests" value={pendingRequests} color="border-yellow-500" />
        <StatsCard title="Completed Today" value={completedAppointments} color="border-purple-500" />
      </div>
      {/* Today's Appointments */}
      <AppointmentCard 
        title="Today's Appointments" 
        appointments={todayAppointmentsList}
      />

      {/* Previous Appointments */}
      <AppointmentCard 
        title="Previous Appointments" 
        appointments={previousAppointmentsList}
      />
    </div>
  );
};

export default DashboardOverview;