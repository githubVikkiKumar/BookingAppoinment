import React, { useState } from 'react';
import { X, User, Mail, Phone, Award, MapPin, Clock, DollarSign, FileText, Upload, CheckCircle, AlertCircle } from 'lucide-react';

interface DoctorRegistrationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onDoctorAdded: () => void;
}

interface FormData {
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
  description: string;
  password: string;
  confirmPassword: string;
}

const DoctorRegistrationForm: React.FC<DoctorRegistrationFormProps> = ({ isOpen, onClose, onDoctorAdded }) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    clinic_name: '',
    clinic_address: '',
    availability: '',
    fees: '',
    description: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const specializations = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Oncology',
    'Pediatrics',
    'Dermatology',
    'Gastroenterology',
    'Psychiatry',
    'Endocrinology',
    'Ophthalmology',
    'Pulmonology',
    'Nephrology',
    'Rheumatology',
    'Urology',
    'Gynecology',
    'Allergy & Immunology',
    'Hematology',
    'Infectious Disease',
    'Anesthesiology',
    'Radiology',
    'Physical Therapy',
    'Dentistry',
    'Podiatry',
    'Otolaryngology',
    'Geriatrics',
    'Neonatology',
    'Plastic Surgery',
    'Sports Medicine',
    'Pathology'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    // Required field validation
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.specialization) newErrors.specialization = 'Specialization is required';
    if (!formData.qualification.trim()) newErrors.qualification = 'Qualification is required';
    if (!formData.experience.trim()) newErrors.experience = 'Experience is required';
    if (!formData.clinic_name.trim()) newErrors.clinic_name = 'Clinic name is required';
    if (!formData.clinic_address.trim()) newErrors.clinic_address = 'Clinic address is required';
    if (!formData.availability.trim()) newErrors.availability = 'Availability is required';
    if (!formData.fees.trim()) newErrors.fees = 'Consultation fees is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm password is required';

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (formData.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Password validation
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    // Password confirmation
    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Experience validation
    if (formData.experience && isNaN(Number(formData.experience))) {
      newErrors.experience = 'Experience must be a valid number';
    }

    // Fees validation
    if (formData.fees && isNaN(Number(formData.fees))) {
      newErrors.fees = 'Fees must be a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setSubmitStatus('error');
      setSubmitMessage('Please fix the errors in the form before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');

    try {
      console.log('🔄 Submitting doctor registration...');
      
      const doctorData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        specialization: formData.specialization,
        qualification: formData.qualification.trim(),
        experience: formData.experience.trim(),
        clinic_name: formData.clinic_name.trim(),
        clinic_address: formData.clinic_address.trim(),
        availability: formData.availability.trim(),
        fees: formData.fees.trim(),
        description: formData.description.trim(),
        password: formData.password,
        status: 'pending', // New doctors start as pending
        profileCompleted: true,
        certificate: {
          file: '',
          fileName: '',
          fileSize: 0,
          verificationStatus: 'pending',
          verificationScore: 0
        }
      };

      console.log('📋 Doctor data to submit:', doctorData);

      const response = await fetch('http://localhost:5000/api/doctors/register-doctor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(doctorData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Doctor registered successfully:', result);
        
        setSubmitStatus('success');
        setSubmitMessage(`Doctor ${doctorData.name} has been registered successfully! They will appear in the pending doctors list.`);
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          specialization: '',
          qualification: '',
          experience: '',
          clinic_name: '',
          clinic_address: '',
          availability: '',
          fees: '',
          description: '',
          password: '',
          confirmPassword: ''
        });
        
        // Notify parent component
        onDoctorAdded();
        
        // Ask if user wants to login as the registered doctor
        setTimeout(() => {
          const shouldLogin = window.confirm(
            `Doctor ${doctorData.name} has been registered successfully!\n\n` +
            `Would you like to login as this doctor to access their dashboard?\n\n` +
            `Email: ${doctorData.email}\n` +
            `Password: [The password you just entered]`
          );
          
          if (shouldLogin) {
            handleDoctorLogin(doctorData.email, doctorData.password);
          }
        }, 1000);
        
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to register doctor:', errorData);
        
        setSubmitStatus('error');
        setSubmitMessage(`Failed to register doctor: ${errorData.error || 'Unknown error occurred'}`);
      }
      
    } catch (error) {
      console.error('❌ Error registering doctor:', error);
      setSubmitStatus('error');
      setSubmitMessage('Network error occurred. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        name: '',
        email: '',
        phone: '',
        specialization: '',
        qualification: '',
        experience: '',
        clinic_name: '',
        clinic_address: '',
        availability: '',
        fees: '',
        description: '',
        password: '',
        confirmPassword: ''
      });
      setErrors({});
      setSubmitStatus('idle');
      setSubmitMessage('');
      onClose();
    }
  };

  // Handle doctor login after registration
  const handleDoctorLogin = async (email: string, password: string) => {
    try {
      console.log('🔄 Attempting to login doctor after registration...');
      
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Doctor login successful:', data);
        
        // Store token and doctor data
        localStorage.setItem('token', data.token);
        localStorage.setItem('doctorData', JSON.stringify(data.user));
        
        // Dispatch auth change event
        window.dispatchEvent(new Event('authChanged'));
        
        // Close the registration modal
        onClose();
        
        // Show success message
        alert(`Welcome Dr. ${data.user.name}! You have been logged in successfully.`);
        
        // Redirect to doctor dashboard
        window.location.href = '/doctor-dashboard';
        
      } else {
        console.error('❌ Doctor login failed:', data);
        alert(`Login failed: ${data.error || 'Unknown error'}\n\nYou can login manually later using:\nEmail: ${email}\nPassword: [Your password]`);
      }
      
    } catch (error) {
      console.error('❌ Error during doctor login:', error);
      alert(`Login error: ${error}\n\nYou can login manually later using:\nEmail: ${email}\nPassword: [Your password]`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <User className="w-6 h-6 mr-2 text-blue-600" />
            Register New Doctor
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-500 hover:text-gray-700 text-2xl disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Status Messages */}
          {submitStatus === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-green-800">{submitMessage}</span>
            </div>
          )}
          
          {submitStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
              <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
              <span className="text-red-800">{submitMessage}</span>
            </div>
          )}

          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter doctor's full name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-1" />
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="doctor@example.com"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="+1 (555) 123-4567"
              />
              {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Award className="w-4 h-4 inline mr-1" />
                Specialization *
              </label>
              <select
                name="specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.specialization ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select Specialization</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
              {errors.specialization && <p className="text-red-500 text-sm mt-1">{errors.specialization}</p>}
            </div>
          </div>

          {/* Professional Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Award className="w-4 h-4 inline mr-1" />
                Qualification *
              </label>
              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.qualification ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="MBBS, MD, PhD, etc."
              />
              {errors.qualification && <p className="text-red-500 text-sm mt-1">{errors.qualification}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                Years of Experience *
              </label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.experience ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="5"
                min="0"
                max="50"
              />
              {errors.experience && <p className="text-red-500 text-sm mt-1">{errors.experience}</p>}
            </div>
          </div>

          {/* Clinic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Clinic Name *
              </label>
              <input
                type="text"
                name="clinic_name"
                value={formData.clinic_name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.clinic_name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="City General Hospital"
              />
              {errors.clinic_name && <p className="text-red-500 text-sm mt-1">{errors.clinic_name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="w-4 h-4 inline mr-1" />
                Consultation Fees (₹) *
              </label>
              <input
                type="number"
                name="fees"
                value={formData.fees}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.fees ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="500"
                min="0"
              />
              {errors.fees && <p className="text-red-500 text-sm mt-1">{errors.fees}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Clinic Address *
            </label>
            <textarea
              name="clinic_address"
              value={formData.clinic_address}
              onChange={handleInputChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.clinic_address ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="123 Main Street, City, State, ZIP Code"
            />
            {errors.clinic_address && <p className="text-red-500 text-sm mt-1">{errors.clinic_address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-1" />
              Availability *
            </label>
            <input
              type="text"
              name="availability"
              value={formData.availability}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.availability ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Mon-Fri: 9AM-5PM, Sat: 9AM-1PM"
            />
            {errors.availability && <p className="text-red-500 text-sm mt-1">{errors.availability}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-1" />
              Professional Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief description about the doctor's expertise, approach, and any additional information..."
            />
          </div>

          {/* Password Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Minimum 6 characters"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Confirm password"
              />
              {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Registering...
                </>
              ) : (
                <>
                  <User className="w-4 h-4 mr-2" />
                  Register Doctor
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorRegistrationForm;
