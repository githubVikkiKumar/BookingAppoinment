// Test script to verify doctor registration functionality
const testDoctorRegistration = async () => {
  const testDoctorData = {
    name: 'Dr. Test Doctor',
    email: 'testdoctor@example.com',
    phone: '+1234567890',
    specialization: 'Cardiology',
    qualification: 'MBBS, MD',
    experience: '5',
    clinic_name: 'Test Medical Center',
    clinic_address: '123 Test Street, Test City',
    availability: 'Mon-Fri: 9AM-5PM',
    fees: '500',
    description: 'Test doctor for verification',
    password: 'testpassword123',
    confirmPassword: 'testpassword123'
  };

  try {
    console.log('🧪 Testing doctor registration...');
    
    const response = await fetch('http://localhost:5000/api/doctors/register-doctor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testDoctorData)
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Doctor registration test PASSED:', result);
      return true;
    } else {
      console.log('❌ Doctor registration test FAILED:', result);
      return false;
    }
  } catch (error) {
    console.log('❌ Doctor registration test ERROR:', error);
    return false;
  }
};

// Run the test
testDoctorRegistration();
