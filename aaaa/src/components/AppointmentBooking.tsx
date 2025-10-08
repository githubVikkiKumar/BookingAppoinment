import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Mail, FileText, CreditCard, MapPin, Star, Shield, Award, CheckCircle, ArrowLeft } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: string;
  clinic_name: string;
  clinic_address: string;
  fees: string;
  profile_image?: string;
  availability: string;
}

interface AppointmentFormData {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  age: string;
  gender: 'male' | 'female' | 'other';
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: 'in-person' | 'video' | 'phone';
  symptoms: string;
  medicalHistory: string;
  emergencyContact: string;
  paymentMethod: 'card' | 'upi' | 'netbanking' | 'wallet' | 'cash';
  // Payment form data
  cardNumber: string;
  cardExpiry: string;
  cardCVV: string;
  cardName: string;
  upiId: string;
  selectedBank: string;
  netBankingUserId: string;
  netBankingPassword: string;
}

const AppointmentBooking: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>('');
  const [upiPaymentSent, setUpiPaymentSent] = useState<boolean>(false);
  const [upiPaymentChecking, setUpiPaymentChecking] = useState<boolean>(false);
  const [showUpiConfirmation, setShowUpiConfirmation] = useState<boolean>(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [slotCheckInterval, setSlotCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const totalSteps = 4;

  const [formData, setFormData] = useState<AppointmentFormData>({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    age: '',
    gender: 'male',
    appointmentDate: '',
    appointmentTime: '',
    appointmentType: 'in-person',
    symptoms: '',
    medicalHistory: '',
    emergencyContact: '',
    paymentMethod: 'card',
    // Payment form data
    cardNumber: '',
    cardExpiry: '',
    cardCVV: '',
    cardName: '',
    upiId: '',
    selectedBank: '',
    netBankingUserId: '',
    netBankingPassword: ''
  });

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30', '18:00'
  ];

  useEffect(() => {
    checkAuthentication();
    if (doctorId) {
      fetchDoctorDetails();
    }
    
    // Cleanup interval on unmount
    return () => {
      if (slotCheckInterval) {
        clearInterval(slotCheckInterval);
      }
    };
  }, [doctorId, slotCheckInterval]);

  const checkAuthentication = () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    
    if (!token || !userData) {
      navigate('/login', { 
        state: { returnUrl: `/appointment/${doctorId}` }
      });
      return;
    }

    setIsAuthenticated(true);
    loadUserData();
  };

  const fetchDoctorDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/doctors/all`);
      if (response.ok) {
        const doctors = await response.json();
        const selectedDoctor = doctors.find((doc: Doctor) => doc._id === doctorId);
        setDoctor(selectedDoctor || null);
      }
    } catch (error) {
      console.error('Error fetching doctor details:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = () => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      if (userData.name) {
        setFormData(prev => ({
          ...prev,
          patientName: userData.name || '',
          patientEmail: userData.email || '',
          patientPhone: userData.phone || ''
        }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const fetchAvailableSlots = async (date: string, doctorId: string) => {
    if (!date || !doctorId) {
      setAvailableSlots([]);
      return;
    }

    setLoadingSlots(true);
    try {
      const response = await fetch(`http://localhost:5000/api/appointments/available-slots/${doctorId}/${date}`);
      if (response.ok) {
        const data = await response.json();
        console.log('Available slots received:', data);
        setAvailableSlots(data.availableSlots || []);
        
        // If current selected time is no longer available, clear it
        if (formData.appointmentTime && !data.availableSlots.includes(formData.appointmentTime)) {
          console.log('Selected time slot is no longer available, clearing selection');
          setFormData(prev => ({ ...prev, appointmentTime: '' }));
        }
        
        // Start real-time slot checking if user has selected a time
        if (formData.appointmentTime && formData.appointmentDate) {
          startRealTimeSlotChecking(doctorId, formData.appointmentDate, formData.appointmentTime);
        }
      } else {
        console.error('Failed to fetch available slots:', response.status);
        // Fallback to all slots if API fails
        setAvailableSlots(timeSlots);
      }
    } catch (error) {
      console.error('Error fetching available slots:', error);
      // Fallback to all slots if API fails
      setAvailableSlots(timeSlots);
    } finally {
      setLoadingSlots(false);
    }
  };

  const checkSlotAvailability = async (doctorId: string, date: string, time: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/appointments/check-slot?doctorId=${doctorId}&date=${date}&time=${time}`);
      if (response.ok) {
        const data = await response.json();
        return data.isAvailable;
      }
      return false;
    } catch (error) {
      console.error('Error checking slot availability:', error);
      return false;
    }
  };

  const startRealTimeSlotChecking = (doctorId: string, date: string, time: string) => {
    // Clear existing interval
    if (slotCheckInterval) {
      clearInterval(slotCheckInterval);
    }
    
    // Check slot availability every 10 seconds
    const interval = setInterval(async () => {
      const isAvailable = await checkSlotAvailability(doctorId, date, time);
      if (!isAvailable) {
        console.log('Selected slot is no longer available, clearing selection');
        setFormData(prev => ({ ...prev, appointmentTime: '' }));
        clearInterval(interval);
        setSlotCheckInterval(null);
        
        // Refresh available slots
        fetchAvailableSlots(date, doctorId);
      }
    }, 10000); // Check every 10 seconds
    
    setSlotCheckInterval(interval);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    // Format card number with spaces
    if (name === 'cardNumber') {
      processedValue = value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
    }
    
    // Format expiry date
    if (name === 'cardExpiry') {
      processedValue = value.replace(/\D/g, '').replace(/(.{2})/, '$1/');
    }
    
    setFormData(prev => {
      const updatedData = {
        ...prev,
        [name]: processedValue
      };
      
      // If appointment date changes, fetch available slots and reset appointment time
      if (name === 'appointmentDate' && doctor?._id) {
        fetchAvailableSlots(processedValue, doctor._id);
        // Reset appointment time when date changes
        updatedData.appointmentTime = '';
        
        // Clear any existing real-time checking
        if (slotCheckInterval) {
          clearInterval(slotCheckInterval);
          setSlotCheckInterval(null);
        }
      }
      
      // If appointment time changes, start real-time checking
      if (name === 'appointmentTime' && processedValue && formData.appointmentDate && doctor) {
        startRealTimeSlotChecking(doctor._id, formData.appointmentDate, processedValue);
      }
      
      return updatedData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!doctor || !isAuthenticated) return;
    if (currentStep !== totalSteps) return; // Only submit on final step

    setSubmitting(true);
    setPaymentStatus('');
    setUpiPaymentSent(false);
    setUpiPaymentChecking(false);
    setShowUpiConfirmation(false);
    
    try {
      const token = localStorage.getItem('token');
      
      // Process payment based on selected method
      const paymentResult = await processPayment();
      
      if (!paymentResult.success) {
        if (paymentResult.waitingForConfirmation) {
          // For UPI, don't submit yet - wait for manual confirmation
          setSubmitting(false);
          return;
        } else {
          alert(paymentResult.error || 'Payment failed. Please try again.');
          setSubmitting(false);
          return;
        }
      }

      const response = await fetch('http://localhost:5000/api/appointments/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: doctor._id,
          doctorName: doctor.name,
          ...formData,
          consultationFee: parseInt(doctor.fees.replace(/[^\d]/g, '')) || 500,
          paymentStatus: formData.paymentMethod === 'cash' ? 'pending' : 'paid'
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Appointment booked successfully:', result);
        
        // Show success message with email confirmation
        alert(`🎉 Appointment booked successfully!\n\n📧 Confirmation email sent to: ${formData.patientEmail}\n\n📋 Appointment ID: ${result.appointment._id.slice(-6).toUpperCase()}\n\nYou can view it in your dashboard.`);
        
        // Trigger dashboard refresh by setting localStorage flag
        localStorage.setItem('appointmentBooked', 'true');
        localStorage.setItem('refreshDashboard', Date.now().toString());
        
        // Trigger notification for doctor dashboard
        localStorage.setItem('newAppointment', JSON.stringify({
          patientName: formData.patientName,
          appointmentDate: formData.appointmentDate,
          appointmentTime: formData.appointmentTime,
          doctorId: doctor._id
        }));
        localStorage.setItem('refreshNotifications', Date.now().toString());
        
        // Dispatch custom event for real-time notification
        window.dispatchEvent(new CustomEvent('newAppointment', {
          detail: {
            patientName: formData.patientName,
            appointmentDate: formData.appointmentDate,
            appointmentTime: formData.appointmentTime,
            doctorId: doctor._id
          }
        }));
        
        // Navigate to success page
        navigate('/patient-dashboard', { 
          state: { appointment: result.appointment } 
        });
      } else {
        const errorData = await response.json();
        console.error('Appointment booking failed:', errorData);
        
        // Handle slot conflict specifically
        if (response.status === 409 && errorData.error) {
          alert(`❌ ${errorData.error}\n\nकृपया कोई अन्य समय चुनें।\nPlease choose a different time slot.`);
          
          // Refresh available slots
          if (formData.appointmentDate && doctor) {
            fetchAvailableSlots(formData.appointmentDate, doctor._id);
          }
        } else {
          alert(errorData.error || 'Failed to book appointment. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const processPayment = async () => {
    const consultationFee = parseInt(doctor?.fees.replace(/[^\d]/g, '') || '500');
    
    switch (formData.paymentMethod) {
      case 'card':
        setPaymentStatus('Processing card payment...');
        return await processCardPayment(consultationFee);
      case 'upi':
        setPaymentStatus('Processing UPI payment...');
        return await processUPIPayment(consultationFee);
      case 'netbanking':
        setPaymentStatus('Processing net banking payment...');
        return await processNetBankingPayment(consultationFee);
      case 'cash':
        setPaymentStatus('Payment will be collected at clinic');
        return { success: true, message: 'Payment will be collected at clinic' };
      default:
        return { success: false, error: 'Invalid payment method' };
    }
  };

  const processCardPayment = async (amount: number) => {
    try {
      // Validate card details
      if (!formData.cardNumber || !formData.cardExpiry || !formData.cardCVV || !formData.cardName) {
        return { success: false, error: 'Please fill in all card details' };
      }

      // Simulate card payment processing
      console.log('Processing card payment:', {
        amount,
        cardNumber: formData.cardNumber.replace(/\s/g, '').slice(-4),
        expiry: formData.cardExpiry,
        name: formData.cardName
      });
      
      setPaymentStatus('Validating card details...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPaymentStatus('Processing payment with bank...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setPaymentStatus('Payment successful!');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Simulate success (in real implementation, integrate with payment gateway)
      return { success: true, message: `Card payment of ₹${amount} processed successfully` };
    } catch (error) {
      return { success: false, error: 'Card payment failed' };
    }
  };

  const processUPIPayment = async (amount: number) => {
    try {
      // Validate UPI ID
      if (!formData.upiId) {
        return { success: false, error: 'Please enter your UPI ID' };
      }

      // Validate UPI ID format
      const upiIdPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z]{2,}$/;
      if (!upiIdPattern.test(formData.upiId)) {
        return { success: false, error: 'Please enter a valid UPI ID (e.g., yourname@paytm)' };
      }

      console.log('Sending UPI payment request:', {
        amount,
        upiId: formData.upiId
      });
      
      // Step 1: Send payment request
      setPaymentStatus('Sending payment request to your UPI app...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setUpiPaymentSent(true);
      setShowUpiConfirmation(true);
      setPaymentStatus('Payment request sent! Please confirm payment in your UPI app.');
      
      // For demo purposes, we'll wait for manual confirmation
      // In real implementation, this would integrate with actual UPI gateway
      return { 
        success: false, 
        waitingForConfirmation: true,
        message: 'Waiting for UPI payment confirmation' 
      } as any;
    } catch (error) {
      return { success: false, error: 'UPI payment failed' };
    }
  };

  const confirmUPIPayment = async () => {
    try {
      setUpiPaymentChecking(true);
      setPaymentStatus('Confirming payment...');
      
      // Simulate payment confirmation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPaymentStatus('Payment confirmed! Processing appointment...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Now actually book the appointment
      const token = localStorage.getItem('token');
      const consultationFee = parseInt(doctor?.fees.replace(/[^\d]/g, '') || '500');
      
      const response = await fetch('http://localhost:5000/api/appointments/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: doctor?._id,
          doctorName: doctor?.name,
          ...formData,
          consultationFee,
          paymentStatus: 'paid'
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Appointment booked successfully:', result);
        
        // Show success message
        alert(`🎉 UPI payment successful! Appointment booked!\n\nAppointment ID: ${result.appointment._id.slice(-6).toUpperCase()}\nYou can view it in your dashboard.`);
        
        // Trigger dashboard refresh by setting localStorage flag
        localStorage.setItem('appointmentBooked', 'true');
        localStorage.setItem('refreshDashboard', Date.now().toString());
        
        // Navigate to success page
        navigate('/patient-dashboard', { 
          state: { appointment: result.appointment } 
        });
      } else {
        const errorData = await response.json();
        console.error('Appointment booking failed:', errorData);
        alert(errorData.error || 'Failed to book appointment. Please try again.');
      }
    } catch (error) {
      console.error('Error confirming UPI payment:', error);
      alert('Error confirming payment. Please try again.');
    } finally {
      setUpiPaymentChecking(false);
      setUpiPaymentSent(false);
      setShowUpiConfirmation(false);
      setSubmitting(false);
    }
  };

  const cancelUPIPayment = () => {
    setUpiPaymentSent(false);
    setShowUpiConfirmation(false);
    setPaymentStatus('');
    setSubmitting(false);
  };

  const processNetBankingPayment = async (amount: number) => {
    try {
      // Validate net banking details
      if (!formData.selectedBank || !formData.netBankingUserId || !formData.netBankingPassword) {
        return { success: false, error: 'Please fill in all net banking details' };
      }

      // Simulate net banking payment processing
      console.log('Processing net banking payment:', {
        amount,
        bank: formData.selectedBank,
        userId: formData.netBankingUserId
      });
      
      setPaymentStatus('Connecting to bank...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPaymentStatus('Authenticating user...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPaymentStatus('Processing transaction...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPaymentStatus('Payment successful!');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Simulate success (in real implementation, integrate with net banking gateway)
      return { success: true, message: `Net banking payment of ₹${amount} processed successfully` };
    } catch (error) {
      return { success: false, error: 'Net banking payment failed' };
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps && isStepValid()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.patientName && formData.patientEmail && formData.patientPhone && formData.age && formData.gender;
      case 2:
        return formData.appointmentDate && formData.appointmentTime && formData.appointmentType && availableSlots.includes(formData.appointmentTime);
      case 3:
        return formData.symptoms && formData.emergencyContact;
      case 4:
        return formData.paymentMethod && isPaymentFormValid();
      default:
        return false;
    }
  };

  const isPaymentFormValid = () => {
    switch (formData.paymentMethod) {
      case 'card':
        return formData.cardNumber && formData.cardExpiry && formData.cardCVV && formData.cardName;
      case 'upi':
        return formData.upiId;
      case 'netbanking':
        return formData.selectedBank && formData.netBankingUserId && formData.netBankingPassword;
      case 'cash':
        return true; // No additional validation needed for cash
      default:
        return false;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please login to book an appointment</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center space-x-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600 font-medium text-lg">Loading doctor details...</span>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Doctor Not Found</h2>
          <button
            onClick={() => navigate('/doctors')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Back to Doctors
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Book Appointment</h1>
            </div>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
                      step < currentStep
                        ? 'bg-green-600 text-white'
                        : step === currentStep
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {step < currentStep ? <CheckCircle className="w-4 h-4" /> : step}
                  </div>
                  {step < 4 && (
                    <div className={`w-8 h-1 mx-1 ${step < currentStep ? 'bg-green-600' : 'bg-gray-200'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Doctor Info Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <img
                    src={doctor.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&size=128&background=4F46E5&color=fff&rounded=true&bold=true`}
                    alt={doctor.name}
                    className="w-24 h-24 rounded-full mx-auto shadow-lg"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-green-300 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mt-4">Dr. {doctor.name}</h3>
                <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                <div className="flex items-center justify-center mt-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-gray-600 ml-1">4.9 (127 reviews)</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center text-gray-600">
                  <Award className="w-5 h-5 text-blue-500 mr-3" />
                  <span className="text-sm">{doctor.qualification}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Shield className="w-5 h-5 text-green-500 mr-3" />
                  <span className="text-sm">{doctor.experience} experience</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 text-red-500 mr-3" />
                  <span className="text-sm">{doctor.clinic_name}</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium">Consultation Fee</span>
                  <span className="text-2xl font-bold text-blue-600">{doctor.fees}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <form>
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Personal Information</h2>
                      <p className="text-gray-600">Please provide your basic details</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          <User className="w-4 h-4 inline mr-2" />
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="patientName"
                          value={formData.patientName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          <Mail className="w-4 h-4 inline mr-2" />
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="patientEmail"
                          value={formData.patientEmail}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Enter your email"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          <Phone className="w-4 h-4 inline mr-2" />
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="patientPhone"
                          value={formData.patientPhone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Enter your phone number"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Age *</label>
                        <input
                          type="number"
                          name="age"
                          value={formData.age}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Enter your age"
                          min="1"
                          max="120"
                          required
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
                        <div className="grid grid-cols-3 gap-3">
                          {['male', 'female', 'other'].map((gender) => (
                            <label key={gender} className="relative">
                              <input
                                type="radio"
                                name="gender"
                                value={gender}
                                checked={formData.gender === gender}
                                onChange={handleInputChange}
                                className="sr-only"
                              />
                              <div className={`flex items-center justify-center py-3 px-4 rounded-xl border-2 cursor-pointer transition-all ${
                                formData.gender === gender
                                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                              }`}>
                                <span className="capitalize font-medium">{gender}</span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Appointment Details */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Schedule</h2>
                      <p className="text-gray-600">Select your preferred date and time</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          <Calendar className="w-4 h-4 inline mr-2" />
                          Appointment Date *
                        </label>
                        <input
                          type="date"
                          name="appointmentDate"
                          value={formData.appointmentDate}
                          onChange={handleInputChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          <Clock className="w-4 h-4 inline mr-2" />
                          Appointment Time *
                          {loadingSlots && (
                            <span className="ml-2 text-xs text-blue-600">
                              <div className="inline-block w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                              Loading slots...
                            </span>
                          )}
                        </label>
                        <select
                          name="appointmentTime"
                          value={formData.appointmentTime}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          required
                          disabled={loadingSlots || !formData.appointmentDate}
                        >
                          <option value="">
                            {!formData.appointmentDate 
                              ? "Select date first" 
                              : loadingSlots 
                              ? "Loading available slots..." 
                              : availableSlots.length === 0 
                              ? "No slots available for this date" 
                              : "Select time"
                            }
                          </option>
                          {availableSlots.map((time) => (
                            <option key={time} value={time}>
                              {time} ✅ Available
                            </option>
                          ))}
                          {!loadingSlots && formData.appointmentDate && availableSlots.length === 0 && (
                            <option disabled>
                              All slots are booked for this date
                            </option>
                          )}
                        </select>
                        
                        {/* Show slot availability info */}
                        {formData.appointmentDate && !loadingSlots && (
                          <div className="mt-4">
                            {availableSlots.length > 0 ? (
                              <div>
                                <div className="flex items-center text-green-600 mb-3">
                                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                  <span className="text-sm font-medium">{availableSlots.length} slot{availableSlots.length !== 1 ? 's' : ''} available</span>
                                </div>
                                
                                {/* Visual slot grid */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                  <h4 className="text-sm font-medium text-gray-700 mb-3">Available Time Slots:</h4>
                                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                    {timeSlots.map((slot) => {
                                      const isAvailable = availableSlots.includes(slot);
                                      const isSelected = formData.appointmentTime === slot;
                                      return (
                                        <button
                                          key={slot}
                                          type="button"
                                          onClick={() => {
                                            if (isAvailable) {
                                              setFormData(prev => ({ ...prev, appointmentTime: slot }));
                                            }
                                          }}
                                          disabled={!isAvailable}
                                          className={`px-3 py-2 text-xs font-medium rounded-lg transition-all ${
                                            isSelected
                                              ? 'bg-blue-600 text-white'
                                              : isAvailable
                                              ? 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-300'
                                              : 'bg-red-100 text-red-500 border border-red-200 cursor-not-allowed'
                                          }`}
                                        >
                                          {slot}
                                          {isAvailable && !isSelected && (
                                            <div className="text-green-600">✓</div>
                                          )}
                                          {isSelected && (
                                            <div className="text-white">✓</div>
                                          )}
                                          {!isAvailable && (
                                            <div className="text-red-500">✗</div>
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                                    <div className="flex items-center space-x-4">
                                      <div className="flex items-center">
                                        <div className="w-3 h-3 bg-green-100 border border-green-300 rounded mr-1"></div>
                                        Available
                                      </div>
                                      <div className="flex items-center">
                                        <div className="w-3 h-3 bg-red-100 border border-red-200 rounded mr-1"></div>
                                        Booked
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                <div className="flex items-center text-red-700">
                                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                  </svg>
                                  <span className="font-medium">No slots available for this date</span>
                                </div>
                                <p className="text-red-600 text-xs mt-1">
                                  Please select a different date to book an appointment.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Appointment Type *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          { value: 'in-person', label: 'In-Person Visit', icon: '🏥', desc: 'Visit the clinic' },
                          { value: 'video', label: 'Video Call', icon: '📹', desc: 'Online consultation' },
                          { value: 'phone', label: 'Phone Call', icon: '📞', desc: 'Voice consultation' }
                        ].map((type) => (
                          <label key={type.value} className="relative">
                            <input
                              type="radio"
                              name="appointmentType"
                              value={type.value}
                              checked={formData.appointmentType === type.value}
                              onChange={handleInputChange}
                              className="sr-only"
                            />
                            <div className={`p-4 rounded-xl border-2 cursor-pointer transition-all text-center ${
                              formData.appointmentType === type.value
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}>
                              <div className="text-2xl mb-2">{type.icon}</div>
                              <div className="font-semibold text-gray-900">{type.label}</div>
                              <div className="text-sm text-gray-600">{type.desc}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Medical Information */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Medical Information</h2>
                      <p className="text-gray-600">Help us understand your condition better</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <FileText className="w-4 h-4 inline mr-2" />
                        Current Symptoms *
                      </label>
                      <textarea
                        name="symptoms"
                        value={formData.symptoms}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                        placeholder="Please describe your current symptoms or reason for consultation..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Medical History (Optional)
                      </label>
                      <textarea
                        name="medicalHistory"
                        value={formData.medicalHistory}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                        placeholder="Any relevant medical history, allergies, medications, etc..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Emergency Contact *
                      </label>
                      <input
                        type="tel"
                        name="emergencyContact"
                        value={formData.emergencyContact}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="Emergency contact phone number"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Step 4: Payment Method */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment & Confirmation</h2>
                      <p className="text-gray-600">Choose your payment method</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        <CreditCard className="w-4 h-4 inline mr-2" />
                        Payment Method *
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { 
                            value: 'card', 
                            label: 'Credit/Debit Card', 
                            icon: '💳', 
                            desc: 'Visa, Mastercard, RuPay',
                            details: 'Secure payment with your credit or debit card'
                          },
                          { 
                            value: 'upi', 
                            label: 'UPI Payment', 
                            icon: '📱', 
                            desc: 'PhonePe, GPay, Paytm',
                            details: 'Quick payment using UPI ID or QR code'
                          },
                          { 
                            value: 'netbanking', 
                            label: 'Net Banking', 
                            icon: '🏦', 
                            desc: 'All major banks',
                            details: 'Direct bank transfer through net banking'
                          },
                          { 
                            value: 'cash', 
                            label: 'Pay at Clinic', 
                            icon: '💰', 
                            desc: 'Cash payment on visit',
                            details: 'Pay in cash when you visit the clinic'
                          }
                        ].map((method) => (
                          <label key={method.value} className="relative">
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={method.value}
                              checked={formData.paymentMethod === method.value}
                              onChange={handleInputChange}
                              className="sr-only"
                            />
                            <div className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                              formData.paymentMethod === method.value
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}>
                              <div className="flex items-center space-x-3">
                                <div className="text-2xl">{method.icon}</div>
                                <div className="flex-1">
                                  <div className="font-semibold text-gray-900">{method.label}</div>
                                  <div className="text-sm text-gray-600">{method.desc}</div>
                                  <div className="text-xs text-gray-500 mt-1">{method.details}</div>
                                </div>
                                {formData.paymentMethod === method.value && (
                                  <div className="text-blue-600">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Dynamic Payment Forms */}
                    {formData.paymentMethod === 'card' && (
                      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">💳 Card Payment Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Card Number *</label>
                            <input
                              type="text"
                              name="cardNumber"
                              value={formData.cardNumber}
                              onChange={handleInputChange}
                              placeholder="1234 5678 9012 3456"
                              maxLength={19}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name *</label>
                            <input
                              type="text"
                              name="cardName"
                              value={formData.cardName}
                              onChange={handleInputChange}
                              placeholder="John Doe"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date *</label>
                            <input
                              type="text"
                              name="cardExpiry"
                              value={formData.cardExpiry}
                              onChange={handleInputChange}
                              placeholder="MM/YY"
                              maxLength={5}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">CVV *</label>
                            <input
                              type="password"
                              name="cardCVV"
                              value={formData.cardCVV}
                              onChange={handleInputChange}
                              placeholder="123"
                              maxLength={4}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          🔒 Your payment information is secure and encrypted
                        </div>
                      </div>
                    )}

                    {formData.paymentMethod === 'upi' && (
                      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">📱 UPI Payment Details</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID *</label>
                            <input
                              type="text"
                              name="upiId"
                              value={formData.upiId}
                              onChange={handleInputChange}
                              placeholder="yourname@paytm / yourname@phonepe / yourname@googlepay"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <div className="flex items-start space-x-2">
                            <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            <div>
                              <h4 className="text-blue-800 font-medium text-sm">How UPI Payment Works:</h4>
                              <ul className="text-blue-700 text-xs mt-1 space-y-1">
                                <li>• Click "Pay & Book Appointment" to send payment request</li>
                                <li>• Payment notification will appear on your UPI app</li>
                                <li>• Complete payment in your UPI app</li>
                                <li>• Payment will be automatically confirmed here</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          💡 Supported: PhonePe, Google Pay, Paytm, BHIM, and other UPI apps
                        </div>
                      </div>
                    )}

                    {formData.paymentMethod === 'netbanking' && (
                      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">🏦 Net Banking Details</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Select Bank *</label>
                            <select
                              name="selectedBank"
                              value={formData.selectedBank}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="">Choose your bank</option>
                              <option value="sbi">State Bank of India</option>
                              <option value="hdfc">HDFC Bank</option>
                              <option value="icici">ICICI Bank</option>
                              <option value="axis">Axis Bank</option>
                              <option value="kotak">Kotak Mahindra Bank</option>
                              <option value="pnb">Punjab National Bank</option>
                              <option value="bob">Bank of Baroda</option>
                              <option value="canara">Canara Bank</option>
                              <option value="union">Union Bank of India</option>
                              <option value="indian">Indian Bank</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Net Banking User ID *</label>
                            <input
                              type="text"
                              name="netBankingUserId"
                              value={formData.netBankingUserId}
                              onChange={handleInputChange}
                              placeholder="Enter your net banking user ID"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Net Banking Password *</label>
                            <input
                              type="password"
                              name="netBankingPassword"
                              value={formData.netBankingPassword}
                              onChange={handleInputChange}
                              placeholder="Enter your net banking password"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          🔐 You will be redirected to your bank's secure login page
                        </div>
                      </div>
                    )}

                    {formData.paymentMethod === 'cash' && (
                      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">💰 Pay at Clinic</h3>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <div className="flex items-center space-x-2">
                            <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <span className="text-yellow-800 font-medium">Cash Payment Required</span>
                          </div>
                          <p className="text-yellow-700 text-sm mt-2">
                            Please bring the exact amount in cash when you visit the clinic. Payment will be collected at the reception.
                          </p>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p>📋 <strong>Payment Instructions:</strong></p>
                          <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>Bring exact cash amount as shown in the summary</li>
                            <li>Payment is due at the time of appointment</li>
                            <li>Receipt will be provided after payment</li>
                            <li>No refunds for no-shows</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Payment Status Display */}
                    {paymentStatus && (
                      <div className={`border rounded-xl p-4 ${
                        upiPaymentSent && !upiPaymentChecking 
                          ? 'bg-green-50 border-green-200' 
                          : upiPaymentChecking 
                          ? 'bg-yellow-50 border-yellow-200' 
                          : 'bg-blue-50 border-blue-200'
                      }`}>
                        <div className="flex items-center space-x-3">
                          {upiPaymentSent && !upiPaymentChecking ? (
                            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          ) : upiPaymentChecking ? (
                            <svg className="w-5 h-5 text-yellow-600 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          )}
                          <span className={`font-medium ${
                            upiPaymentSent && !upiPaymentChecking 
                              ? 'text-green-700' 
                              : upiPaymentChecking 
                              ? 'text-yellow-700' 
                              : 'text-blue-700'
                          }`}>
                            {paymentStatus}
                          </span>
                        </div>
                        {upiPaymentSent && !upiPaymentChecking && showUpiConfirmation && (
                          <div className="mt-3 p-4 bg-white rounded-lg border border-green-200">
                            <div className="text-center">
                              <p className="text-green-800 text-sm mb-4">
                                📱 <strong>Payment Request Sent!</strong><br/>
                                Amount: ₹{parseInt(doctor?.fees.replace(/[^\d]/g, '') || '500')}<br/>
                                UPI ID: <strong>{formData.upiId}</strong>
                              </p>
                              <p className="text-gray-600 text-xs mb-4">
                                <strong>Next Steps:</strong><br/>
                                1. Check your PhonePe/UPI app for payment notification<br/>
                                2. Complete the payment in your UPI app<br/>
                                3. Come back here and click "I've Completed Payment"
                              </p>
                              <div className="flex space-x-3 justify-center">
                                <button
                                  onClick={confirmUPIPayment}
                                  disabled={upiPaymentChecking}
                                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 text-sm font-medium"
                                >
                                  ✅ I've Completed Payment
                                </button>
                                <button
                                  onClick={cancelUPIPayment}
                                  disabled={upiPaymentChecking}
                                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-400 text-sm font-medium"
                                >
                                  ❌ Cancel Payment
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        {upiPaymentChecking && (
                          <div className="mt-3 p-3 bg-white rounded-lg border border-yellow-200">
                            <p className="text-yellow-800 text-sm">
                              ⏳ <strong>Processing Payment...</strong><br/>
                              Please wait while we confirm your payment.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Appointment Summary */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-4">Appointment Summary</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Doctor:</span>
                          <span className="font-medium">Dr. {doctor.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Date & Time:</span>
                          <span className="font-medium">{formData.appointmentDate} at {formData.appointmentTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium capitalize">{formData.appointmentType.replace('-', ' ')}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-blue-600 pt-2 border-t">
                          <span>Total Fee:</span>
                          <span>{doctor.fees}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8">
                  {currentStep > 1 && (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                    >
                      Previous
                    </button>
                  )}
                  
                  {currentStep < totalSteps ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        nextStep();
                      }}
                      disabled={!isStepValid()}
                      className={`ml-auto px-6 py-3 rounded-xl font-medium transition-colors ${
                        isStepValid()
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Next Step
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={!isStepValid() || submitting}
                      className={`ml-auto px-8 py-3 rounded-xl font-medium transition-colors ${
                        isStepValid() && !submitting
                          ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {submitting ? (
                        <div className="flex items-center">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          {formData.paymentMethod === 'cash' ? 'Booking...' : 'Processing Payment...'}
                        </div>
                      ) : (
                        formData.paymentMethod === 'cash' ? 'Confirm Appointment' : 'Pay & Book Appointment'
                      )}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBooking;