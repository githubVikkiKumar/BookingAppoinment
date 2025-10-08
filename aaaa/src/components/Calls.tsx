import React, { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';

const Calls: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  const { patients, selectedPatientId } = context;
  const visiblePatients = useMemo(() => {
    if (selectedPatientId) return patients.filter(p => p.id === selectedPatientId);
    return patients;
  }, [patients, selectedPatientId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Calls</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiblePatients.map(patient => (
          <div key={patient.id} className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800">{patient.name}</h3>
            <p className="text-sm text-gray-600">{patient.phone || 'Phone not available'}</p>
            <button
              onClick={() => {
                // Create local notification for real-time feedback
                try {
                  const message = `Phone call started with ${patient.name}`;
                  if (context && context.addNotification) {
                    context.addNotification({ message, type: 'update', read: false });
                  }
                } catch {}

                // Initiate tel: link in browser for demo
                if (patient.phone) {
                  window.location.href = `tel:${patient.phone}`;
                } else {
                  alert('No phone number available');
                }
              }}
              className="mt-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition"
            >
              Start Phone Call
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calls;