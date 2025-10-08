import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

const Reports: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { patients, appointments } = context;

  const totalPatients = patients.length;
  const totalAppointments = appointments.length;
  const criticalPatients = patients.filter(p => p.status === 'Critical').length;
  const completedAppointments = appointments.filter(a => a.status === 'Completed').length;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Patient Statistics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-md">
            <p className="text-lg font-medium text-gray-600">Total Patients</p>
            <p className="text-2xl font-bold text-blue-600">{totalPatients}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-md">
            <p className="text-lg font-medium text-gray-600">Critical Patients</p>
            <p className="text-2xl font-bold text-red-600">{criticalPatients}</p>
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Appointment Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 rounded-md">
            <p className="text-lg font-medium text-gray-600">Total Appointments</p>
            <p className="text-2xl font-bold text-green-600">{totalAppointments}</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-md">
            <p className="text-lg font-medium text-gray-600">Completed Appointments</p>
            <p className="text-2xl font-bold text-purple-600">{completedAppointments}</p>
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Generate Report</h2>
        <div className="space-y-4">
          <select className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="patient">Patient Report</option>
            <option value="appointment">Appointment Report</option>
            <option value="billing">Billing Report</option>
          </select>
          <button className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 transition">
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;