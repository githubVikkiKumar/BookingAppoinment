import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';

const Prescriptions: React.FC = () => {
  const context = useContext(AppContext);
  if (!context) return null;
  
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [allPatients, setAllPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
  const doctorId = doctorData?._id || doctorData?.id;

  const fetchList = async () => {
    if (!doctorId) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`http://localhost:5000/api/medical/${doctorId}/prescriptions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.prescriptions || []);
      }
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllPatients = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch('http://localhost:5000/api/auth/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Fetched patients:', data);
        setAllPatients(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const createItem = async () => {
    if (isSubmitting) return;
    
    if (!doctorId) {
      alert('Doctor ID not found. Please login again.');
      return;
    }
    
    if (!selectedPatient) {
      alert('Please select a patient first.');
      return;
    }
    
    if (!selectedPatient.email) {
      alert('Patient email is required to create prescription.');
      return;
    }
    
    const validMedicines = medicines.filter(m => m.name.trim() !== '');
    if (validMedicines.length === 0) {
      alert('Please add at least one medicine to the prescription.');
      return;
    }
    
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('token') || '';
      
      const prescriptionData = {
        userId: selectedPatient._id || selectedPatient.id,
        patientName: selectedPatient.name,
        patientEmail: selectedPatient.email.toLowerCase().trim(),
        patientPhone: selectedPatient.phone || '',
        notes: notes.trim(),
        medicines: validMedicines
      };
      
      console.log('Creating prescription with data:', prescriptionData);
      
      const res = await fetch(`http://localhost:5000/api/medical/${doctorId}/prescriptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(prescriptionData)
      });
      
      if (res.ok) {
        const result = await res.json();
        console.log('Prescription created successfully:', result);
        
        // Reset form
        setNotes('');
        setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
        setSelectedPatient(null);
        setPatientSearchTerm('');
        
        // Refresh the list
        await fetchList();
        
        alert(`✅ Prescription created successfully!\n\nPatient: ${prescriptionData.patientName}\nEmail: ${prescriptionData.patientEmail}\n\nThe patient can now view this prescription in their dashboard.`);
        
      } else {
        const errorText = await res.text();
        console.error('Prescription creation failed:', errorText);
        alert(`❌ Error creating prescription: ${errorText}`);
      }
    } catch (error) {
      console.error('Error creating prescription:', error);
      alert('❌ Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMedicine = (index: number) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== index));
    }
  };

  const updateMedicine = (index: number, field: string, value: string) => {
    const updatedMedicines = [...medicines];
    updatedMedicines[index] = { ...updatedMedicines[index], [field]: value };
    setMedicines(updatedMedicines);
  };

  const resetForm = () => {
    setSelectedPatient(null);
    setPatientSearchTerm('');
    setNotes('');
    setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
  };

  useEffect(() => {
    fetchList();
    fetchAllPatients();
    const interval = setInterval(fetchList, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.patient-dropdown')) {
        setShowPatientDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPatients = allPatients.filter(patient => 
    patient.name?.toLowerCase().includes(patientSearchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(patientSearchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
        <button
          onClick={resetForm}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
        >
          Reset Form
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h2 className="font-semibold text-gray-800 mb-4">Create New Prescription</h2>
        
        {/* Patient Selection */}
        <div className="mb-4 patient-dropdown">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Patient <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={selectedPatient ? `${selectedPatient.name} (${selectedPatient.email})` : patientSearchTerm}
              onChange={(e) => {
                if (!selectedPatient) {
                  setPatientSearchTerm(e.target.value);
                  setShowPatientDropdown(true);
                }
              }}
              onFocus={() => {
                if (!selectedPatient) {
                  setShowPatientDropdown(true);
                }
              }}
              placeholder="Search patient by name or email..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              readOnly={!!selectedPatient}
            />
            
            {showPatientDropdown && !selectedPatient && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredPatients.length === 0 ? (
                  <div className="px-3 py-2 text-gray-500">
                    {patientSearchTerm ? 'No patients found matching your search' : 'No patients available'}
                  </div>
                ) : (
                  filteredPatients.map((patient) => (
                    <div
                      key={patient._id || patient.id}
                      onClick={() => {
                        console.log('Selected patient:', patient);
                        setSelectedPatient(patient);
                        setShowPatientDropdown(false);
                        setPatientSearchTerm('');
                      }}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{patient.name}</div>
                      <div className="text-sm text-gray-500">{patient.email}</div>
                      {patient.phone && <div className="text-xs text-gray-400">{patient.phone}</div>}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          
          {selectedPatient && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-green-800">Selected: {selectedPatient.name}</div>
                  <div className="text-sm text-green-600">{selectedPatient.email}</div>
                  {selectedPatient.phone && <div className="text-xs text-green-500">{selectedPatient.phone}</div>}
                </div>
                <button
                  onClick={() => {
                    setSelectedPatient(null);
                    setPatientSearchTerm('');
                  }}
                  className="text-red-600 hover:text-red-800 font-bold text-lg px-2"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prescription Notes
          </label>
          <textarea 
            value={notes} 
            onChange={e => setNotes(e.target.value)} 
            placeholder="Enter prescription notes, diagnosis, or special instructions..."
            className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        </div>

        {/* Medicines Section */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Medicines <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {medicines.map((medicine, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 p-3 bg-gray-50 rounded-md">
                <input 
                  value={medicine.name} 
                  onChange={e => updateMedicine(idx, 'name', e.target.value)}
                  placeholder="Medicine Name *" 
                  className="border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
                <input 
                  value={medicine.dosage} 
                  onChange={e => updateMedicine(idx, 'dosage', e.target.value)}
                  placeholder="Dosage (e.g., 500mg)" 
                  className="border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
                <input 
                  value={medicine.frequency} 
                  onChange={e => updateMedicine(idx, 'frequency', e.target.value)}
                  placeholder="Frequency (e.g., 3 times daily)" 
                  className="border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
                <input 
                  value={medicine.duration} 
                  onChange={e => updateMedicine(idx, 'duration', e.target.value)}
                  placeholder="Duration (e.g., 7 days)" 
                  className="border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
                <div className="flex justify-center">
                  <button 
                    onClick={() => removeMedicine(idx)}
                    disabled={medicines.length === 1}
                    className="text-red-600 hover:text-red-800 disabled:text-gray-400 font-bold text-lg px-2"
                    title="Remove Medicine"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-between items-center mt-4">
            <button 
              onClick={addMedicine} 
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              + Add Another Medicine
            </button>
            <button 
              onClick={createItem} 
              disabled={isSubmitting || !selectedPatient}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Creating...' : 'Create Prescription'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Prescriptions */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-gray-800">Recent Prescriptions</h2>
          <button 
            onClick={fetchList}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            Refresh
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading prescriptions...</p>
          </div>
        ) : items.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No prescriptions created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-3 py-2 text-left">Patient</th>
                  <th className="px-3 py-2 text-left">Email</th>
                  <th className="px-3 py-2 text-left">Notes</th>
                  <th className="px-3 py-2 text-left">Medicines</th>
                  <th className="px-3 py-2 text-left">Created</th>
                </tr>
              </thead>
              <tbody>
                {items.map((prescription) => (
                  <tr key={prescription._id} className="border-t hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium">{prescription.patientName}</td>
                    <td className="px-3 py-2 text-gray-600">{prescription.patientEmail}</td>
                    <td className="px-3 py-2">{prescription.notes || '-'}</td>
                    <td className="px-3 py-2">
                      {(prescription.medicines || [])
                        .filter((m: any) => m.name)
                        .map((m: any) => m.name)
                        .join(', ') || '-'}
                    </td>
                    <td className="px-3 py-2 text-gray-600">
                      {new Date(prescription.createdAt).toLocaleDateString()} {new Date(prescription.createdAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-gray-400 mt-2">Auto-refreshes every 30 seconds.</p>
      </div>
    </div>
  );
};

export default Prescriptions;