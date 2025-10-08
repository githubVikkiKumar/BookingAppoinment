import React, { useState, useEffect } from 'react';

const DoctorProfile: React.FC = () => {
  const [doctor, setDoctor] = useState({ name: '', email: '', phone: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const storedDoctor = JSON.parse(localStorage.getItem("doctorData") || "{}");
    if (storedDoctor) {
      setDoctor(storedDoctor);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("doctorData", JSON.stringify(doctor));
    setIsEditing(false);
    alert('Profile updated successfully!');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Doctor Profile</h2>
      <div className="space-y-4">
        <input
          type="text"
          value={doctor.name}
          onChange={(e) => setDoctor({ ...doctor, name: e.target.value })}
          disabled={!isEditing}
          className="w-full p-2 border rounded"
        />
        <input
          type="email"
          value={doctor.email}
          onChange={(e) => setDoctor({ ...doctor, email: e.target.value })}
          disabled={!isEditing}
          className="w-full p-2 border rounded"
        />
        <input
          type="text"
          value={doctor.phone}
          onChange={(e) => setDoctor({ ...doctor, phone: e.target.value })}
          disabled={!isEditing}
          className="w-full p-2 border rounded"
        />
      </div>
      <div className="mt-4">
        {isEditing ? (
          <button onClick={handleSave} className="bg-green-500 text-white px-4 py-2 rounded">Save</button>
        ) : (
          <button onClick={() => setIsEditing(true)} className="bg-blue-500 text-white px-4 py-2 rounded">Edit</button>
        )}
      </div>
    </div>
  );
};

export default DoctorProfile;
