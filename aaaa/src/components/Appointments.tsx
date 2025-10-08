import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';

const Appointments: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { appointments, updateAppointmentStatus } = context;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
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
            {appointments.map(appt => (
              <tr key={appt.id} className="border-t">
                <td className="px-4 py-2">{appt.patientName}</td>
                <td className="px-4 py-2">{appt.date}</td>
                <td className="px-4 py-2">{appt.time}</td>
                <td className="px-4 py-2"><StatusBadge status={appt.status} /></td>
                <td className="px-4 py-2 space-x-2">
                  {appt.status === 'scheduled' && (
                    <button onClick={() => updateAppointmentStatus(appt.id, 'confirmed')} className="text-green-600 hover:underline">Confirm</button>
                  )}
                  {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                    <button onClick={() => updateAppointmentStatus(appt.id, 'completed')} className="text-blue-600 hover:underline">Complete</button>
                  )}
                  {appt.status !== 'cancelled' && (
                    <button onClick={() => updateAppointmentStatus(appt.id, 'cancelled')} className="text-red-600 hover:underline">Cancel</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Appointments;