import React, { useState } from 'react';
import { Search, Filter, MoreVertical, Eye, CheckCircle, XCircle, Clock, Calendar, User, Stethoscope } from 'lucide-react';

// Dummy data
const dummyAppointments = [
  { 
    id: 1, 
    user: "John Doe", 
    doctor: "Dr. Emily Brown", 
    date: "2025-09-25", 
    time: "10:30 AM", 
    status: "Confirmed", 
    payment: "Paid",
    type: "In-Person",
    duration: "30 min",
    notes: "Regular checkup",
    userEmail: "john@email.com",
    userPhone: "123-456-7890"
  },
  { 
    id: 2, 
    user: "Jane Smith", 
    doctor: "Dr. Alex Johnson", 
    date: "2025-09-26", 
    time: "2:00 PM", 
    status: "Pending", 
    payment: "Pending",
    type: "Video Call",
    duration: "45 min",
    notes: "Skin consultation",
    userEmail: "jane@email.com",
    userPhone: "987-654-3210"
  },
  { 
    id: 3, 
    user: "Mike Wilson", 
    doctor: "Dr. Sarah Davis", 
    date: "2025-09-27", 
    time: "3:15 PM", 
    status: "Completed", 
    payment: "Paid",
    type: "In-Person",
    duration: "30 min",
    notes: "Child vaccination",
    userEmail: "mike@email.com",
    userPhone: "555-123-4567"
  },
  { 
    id: 4, 
    user: "Lisa Anderson", 
    doctor: "Dr. Robert Lee", 
    date: "2025-09-28", 
    time: "11:00 AM", 
    status: "Cancelled", 
    payment: "Refunded",
    type: "In-Person",
    duration: "60 min",
    notes: "Surgery consultation",
    userEmail: "lisa@email.com",
    userPhone: "444-555-6666"
  },
  { 
    id: 5, 
    user: "David Brown", 
    doctor: "Dr. Emily Brown", 
    date: "2025-09-29", 
    time: "9:00 AM", 
    status: "Confirmed", 
    payment: "Paid",
    type: "Video Call",
    duration: "30 min",
    notes: "Follow-up appointment",
    userEmail: "david@email.com",
    userPhone: "333-444-5555"
  },
];

const AppointmentsManagement: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const appointmentTypes = [...new Set(dummyAppointments.map(a => a.type))];

  const filteredAppointments = dummyAppointments.filter(appointment => {
    const matchesSearch = appointment.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         appointment.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         appointment.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || appointment.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesType = typeFilter === 'all' || appointment.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleViewAppointment = (appointment: any) => {
    setSelectedAppointment(appointment);
    alert(`Viewing appointment:\nUser: ${appointment.user}\nDoctor: ${appointment.doctor}\nDate: ${appointment.date}\nTime: ${appointment.time}\nStatus: ${appointment.status}\nType: ${appointment.type}\nNotes: ${appointment.notes}`);
  };

  const handleConfirmAppointment = (appointment: any) => {
    alert(`Confirming appointment: ${appointment.user} with ${appointment.doctor}`);
    // Here you would typically make an API call to confirm the appointment
  };

  const handleCancelAppointment = (appointment: any) => {
    if (window.confirm(`Are you sure you want to cancel appointment: ${appointment.user} with ${appointment.doctor}?`)) {
      alert(`Cancelling appointment: ${appointment.user} with ${appointment.doctor}`);
      // Here you would typically make an API call to cancel the appointment
    }
  };

  const handleRescheduleAppointment = (appointment: any) => {
    alert(`Rescheduling appointment: ${appointment.user} with ${appointment.doctor}`);
    // Here you would typically open a reschedule modal
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Appointments Management</h2>
          <p className="text-gray-600">Manage all patient appointments and schedules</p>
        </div>
        <div className="text-sm text-gray-500">
          Total Appointments: {dummyAppointments.length}
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search appointments by user, doctor, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              {appointmentTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Confirmed</p>
              <p className="text-lg font-semibold text-gray-900">
                {dummyAppointments.filter(a => a.status === 'Confirmed').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-lg font-semibold text-gray-900">
                {dummyAppointments.filter(a => a.status === 'Pending').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <p className="text-lg font-semibold text-gray-900">
                {dummyAppointments.filter(a => a.status === 'Completed').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Cancelled</p>
              <p className="text-lg font-semibold text-gray-900">
                {dummyAppointments.filter(a => a.status === 'Cancelled').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{appointment.user}</div>
                        <div className="text-sm text-gray-500">{appointment.userEmail}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-4 h-4 text-white" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{appointment.doctor}</div>
                        <div className="text-sm text-gray-500">{appointment.duration}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{appointment.date}</div>
                    <div className="text-sm text-gray-500">{appointment.time}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      appointment.type === 'In-Person' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {appointment.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      appointment.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      appointment.payment === 'Paid' ? 'bg-green-100 text-green-800' :
                      appointment.payment === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {appointment.payment}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewAppointment(appointment)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="View Appointment"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {appointment.status === 'Pending' && (
                        <button
                          onClick={() => handleConfirmAppointment(appointment)}
                          className="text-green-600 hover:text-green-900 p-1 rounded"
                          title="Confirm Appointment"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && (
                        <button
                          onClick={() => handleCancelAppointment(appointment)}
                          className="text-red-600 hover:text-red-900 p-1 rounded"
                          title="Cancel Appointment"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleRescheduleAppointment(appointment)}
                        className="text-yellow-600 hover:text-yellow-900 p-1 rounded"
                        title="Reschedule Appointment"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
        <div className="flex-1 flex justify-between sm:hidden">
          <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            Previous
          </button>
          <button className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            Next
          </button>
        </div>
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredAppointments.length}</span> of{' '}
              <span className="font-medium">{dummyAppointments.length}</span> results
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
              <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                Previous
              </button>
              <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                1
              </button>
              <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentsManagement;
