import React from 'react';

// Types
interface Prescription {
  _id: string;
  doctorId: string | {
    _id: string;
    name: string;
    specialization: string;
    clinic_name?: string;
  };
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface Doctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  experience: string;
  clinic_name: string;
  clinic_address: string;
  availability: string;
  fees: string;
  profile_image: string;
  description: string;
}

interface MyPrescriptionsProps {
  prescriptions: Prescription[];
  doctors: Doctor[];
  loading: boolean;
  lastUpdateTime: Date;
  onRefresh?: () => void;
}

const MyPrescriptions: React.FC<MyPrescriptionsProps> = ({
  prescriptions,
  doctors,
  loading,
  lastUpdateTime,
  onRefresh
}) => {
  const getDoctorName = (doctorId: string | { _id: string; name: string; specialization: string; clinic_name?: string }) => {
    // If doctorId is populated (object), use it directly
    if (typeof doctorId === 'object' && doctorId !== null) {
      return doctorId.name || 'Unknown Doctor';
    }
    
    // If doctorId is string, find in doctors array
    const doctor = doctors.find(d => d._id === doctorId);
    return doctor ? doctor.name : 'Unknown Doctor';
  };

  const getDoctorSpecialty = (doctorId: string | { _id: string; name: string; specialization: string; clinic_name?: string }) => {
    // If doctorId is populated (object), use it directly
    if (typeof doctorId === 'object' && doctorId !== null) {
      return doctorId.specialization || 'General';
    }
    
    // If doctorId is string, find in doctors array
    const doctor = doctors.find(d => d._id === doctorId);
    return doctor ? doctor.specialization : 'General';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">My Prescriptions</h2>
            <p className="text-sm text-gray-600 mt-1">View all prescriptions prescribed to you</p>
          </div>
          <div className="flex items-center gap-4">
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 text-sm"
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
            )}
            <div className="text-xs text-gray-500">
              Last updated: {lastUpdateTime.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading prescriptions...</p>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No prescriptions found</h3>
            <p className="text-gray-600">You don't have any prescriptions yet. Visit a doctor to get your first prescription.</p>
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
              >
                Check Again
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {prescriptions.map((prescription) => {
              const dateInfo = formatDate(prescription.createdAt);
              return (
                <div key={prescription._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow bg-white">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        Prescription #{prescription._id.slice(-6).toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Prescribed by <span className="font-medium">Dr. {getDoctorName(prescription.doctorId)}</span>
                        <span className="text-gray-400"> - {getDoctorSpecialty(prescription.doctorId)}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">{dateInfo.date}</div>
                      <div className="text-xs text-gray-500">{dateInfo.time}</div>
                    </div>
                  </div>
                  
                  {prescription.notes && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Doctor's Notes:
                      </h4>
                      <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md border-l-4 border-blue-500">
                        {prescription.notes}
                      </div>
                    </div>
                  )}
                  
                  {prescription.medicines && prescription.medicines.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                        Prescribed Medicines ({prescription.medicines.filter(m => m.name).length}):
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                        {prescription.medicines.map((medicine, index) => (
                          medicine.name && (
                            <div key={index} className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                <div>
                                  <span className="text-xs font-medium text-blue-700 uppercase tracking-wide">Medicine</span>
                                  <p className="text-sm font-semibold text-gray-900 mt-1">{medicine.name}</p>
                                </div>
                                <div>
                                  <span className="text-xs font-medium text-blue-700 uppercase tracking-wide">Dosage</span>
                                  <p className="text-sm text-gray-800 mt-1">{medicine.dosage || 'Not specified'}</p>
                                </div>
                                <div>
                                  <span className="text-xs font-medium text-blue-700 uppercase tracking-wide">Frequency</span>
                                  <p className="text-sm text-gray-800 mt-1">{medicine.frequency || 'Not specified'}</p>
                                </div>
                                <div>
                                  <span className="text-xs font-medium text-blue-700 uppercase tracking-wide">Duration</span>
                                  <p className="text-sm text-gray-800 mt-1">{medicine.duration || 'Not specified'}</p>
                                </div>
                              </div>
                            </div>
                          )
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Print/Download Option */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end">
                    <button 
                      onClick={() => window.print()}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      Print Prescription
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPrescriptions;