import React, { useContext, useMemo, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const PatientRecords: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { patients, appointments, setSelectedPatientId, selectedPatientId } = context;
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPatients = patients.filter(p => (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()));

  const selectedPatient = useMemo(() => patients.find(p => p.id === selectedPatientId) || null, [patients, selectedPatientId]);
  const selectedAppointments = useMemo(() => {
    if (!selectedPatientId) return [] as typeof appointments;
    return appointments.filter(a => a.patientKey === selectedPatientId || a.patientName === selectedPatient?.name);
  }, [appointments, selectedPatientId, selectedPatient]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Patient Records</h1>
      {selectedPatient && (
        <div className="bg-white rounded-lg shadow-md p-4 border">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">{selectedPatient.name}</h2>
              <p className="text-sm text-gray-600">Email: {selectedPatient.email || '-'}</p>
              <p className="text-sm text-gray-600">Phone: {selectedPatient.phone || '-'}</p>
              {selectedPatient.age && <p className="text-sm text-gray-600">Age: {selectedPatient.age}</p>}
            </div>
            <button
              onClick={() => setSelectedPatientId(null)}
              className="text-sm text-gray-600 hover:text-red-600"
            >
              Clear
            </button>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Recent Appointments</h3>
            {selectedAppointments.length === 0 ? (
              <p className="text-sm text-gray-500">No appointments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-auto text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 text-left">Date</th>
                      <th className="px-3 py-2 text-left">Time</th>
                      <th className="px-3 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedAppointments.map(a => (
                      <tr key={a.id} className="border-t">
                        <td className="px-3 py-2">{a.date}</td>
                        <td className="px-3 py-2">{a.time}</td>
                        <td className="px-3 py-2 capitalize">{a.status.replace('-', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-gray-400 mt-2">Auto-refreshes every 5s.</p>
          </div>
        </div>
      )}
      <input
        type="text"
        placeholder="Search patients..."
        className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
      />
      <div className="overflow-x-auto bg-white rounded-lg shadow-md">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Age</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Phone</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPatients.map(patient => (
              <tr key={patient.id} className="border-t">
                <td className="px-4 py-2">{patient.name}</td>
                <td className="px-4 py-2">{patient.age}</td>
                <td className="px-4 py-2">{patient.email || '-'}</td>
                <td className="px-4 py-2">{patient.phone || '-'}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => {
                      setSelectedPatientId(patient.id);
                      navigate(`/doctor-dashboard?tab=patients`);
                    }}
                    className="text-blue-600 hover:underline mr-2"
                  >
                    View
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPatientId(patient.id);
                      navigate('/doctor-dashboard?tab=video-meetings');
                    }}
                    className="text-green-600 hover:underline mr-2"
                  >
                    Video Call
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPatientId(patient.id);
                      navigate('/doctor-dashboard?tab=calls');
                    }}
                    className="text-purple-600 hover:underline"
                  >
                    Phone Call
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientRecords;