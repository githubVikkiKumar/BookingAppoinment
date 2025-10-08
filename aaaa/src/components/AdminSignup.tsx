import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, User, Mail, Lock, Shield, CheckCircle, IdCard } from 'lucide-react';

interface AdminSignupProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: { name: string; medicalId: string; email: string; password: string }) => void;
}

const AdminSignup: React.FC<AdminSignupProps> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    medicalId: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMedicalStore, setSelectedMedicalStore] = useState<any>(null);

  // Auto-fill medical ID when component opens
  useEffect(() => {
    if (isOpen) {
      autoFillMedicalId();
    }
  }, [isOpen]);

  const autoFillMedicalId = async () => {
    try {
      // Get the current medical data from localStorage (if user is logged in as medical)
      const medicalData = localStorage.getItem('medicalData');
      if (medicalData) {
        const medical = JSON.parse(medicalData);
        
        // Try different possible ID fields
        const medicalId = medical.id || medical._id || medical.medicalId || '';
        
        setFormData(prev => ({
          ...prev,
          medicalId: medicalId
        }));
        setSelectedMedicalStore(medical);
        
        if (!medicalId) {
          setErrors(prev => ({
            ...prev,
            medicalId: 'Medical ID not found in stored data'
          }));
        }
      } else {
        // If no medical data found, show error
        setErrors(prev => ({
          ...prev,
          medicalId: 'Please login as medical store first to create admin account'
        }));
      }
    } catch (error) {
      console.error('Error auto-filling medical ID:', error);
      setErrors(prev => ({
        ...prev,
        medicalId: 'Error loading medical data. Please login as medical store first.'
      }));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Don't allow changes to medicalId field
    if (name === 'medicalId') {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.medicalId.trim()) {
      newErrors.medicalId = 'Medical ID is required. Please login as medical store first.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if medical ID is available
    if (!formData.medicalId) {
      alert('Please login as medical store first to create admin account.');
      return;
    }
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        const response = await fetch('http://localhost:5000/api/admin/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name,
            medicalId: formData.medicalId,
            email: formData.email,
            password: formData.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          alert(data.message || 'Admin registered successfully!');
          onSubmit?.(data.admin);
          onClose();
        } else {
          alert(data.error || 'Registration failed');
        }
      } catch (error) {
        console.error('Registration error:', error);
        alert('Server error: Unable to connect to the server');
      } finally {
        setIsSubmitting(false);
      }
      
      // Reset form (but preserve medicalId)
      const currentMedicalId = formData.medicalId;
      setFormData({
        name: '',
        medicalId: currentMedicalId,
        email: '',
        password: '',
        confirmPassword: ''
      });
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    // Preserve medicalId when closing
    const currentMedicalId = formData.medicalId;
    setFormData({
      name: '',
      medicalId: currentMedicalId,
      email: '',
      password: '',
      confirmPassword: ''
    });
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
    setIsSubmitting(false);
    onClose();
  };

  const getPasswordStrength = (password: string) => {
    if (password.length < 6) return { strength: 0, text: 'Too weak', color: 'bg-red-500' };
    if (password.length < 8) return { strength: 33, text: 'Weak', color: 'bg-orange-500' };
    if (password.length < 12) return { strength: 66, text: 'Good', color: 'bg-yellow-500' };
    return { strength: 100, text: 'Strong', color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  if (!isOpen) return null;

  return (
    <>
      {/* CSS Animations */}
      <style>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-50px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes slideOut {
          from {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateY(-50px) scale(0.9);
          }
        }
      `}</style>

      {/* Enhanced Background Overlay */}
      <div 
        className="fixed inset-0 backdrop-blur-md z-[9998] transition-all duration-500"
        style={{
          background: 'linear-gradient(45deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1), rgba(236, 72, 153, 0.1))'
        }}
        onClick={handleClose}
      />
      
      {/* Modal Container */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div 
          className="relative max-w-md w-full max-h-[95vh] overflow-y-auto transform transition-all duration-500 scale-100"
          style={{
            animation: isOpen ? 'slideIn 0.5s ease-out' : 'slideOut 0.5s ease-in'
          }}
        >
          {/* Glassmorphism Card */}
          <div className="relative backdrop-blur-xl bg-white/20 border border-white/30 rounded-3xl shadow-2xl overflow-hidden">
            
            {/* Animated Background Gradient */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
                backgroundSize: '400% 400%',
                animation: 'gradient 15s ease infinite'
              }}
            />
            
            {/* Content Container */}
            <div className="relative bg-white/90 backdrop-blur-sm">
              
              {/* Header */}
              <div className="relative px-8 pt-8 pb-6">
                <div className="absolute top-4 right-4">
                  <button
                    onClick={handleClose}
                    className="p-2 hover:bg-gray-100/50 rounded-full transition-all duration-300 hover:rotate-90"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
                
                <div className="text-center">
                  <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center mb-4 shadow-lg">
                    <Shield className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    Admin Registration
                  </h2>
                  <p className="text-gray-600 mt-2">Create your administrative account</p>
                </div>
              </div>

              {/* Form Container */}
              <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-6">
                
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Full Name
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className={`h-5 w-5 transition-colors duration-300 ${
                        formData.name ? 'text-blue-500' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white focus:scale-[1.02] ${
                        errors.name 
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                    />
                    {formData.name && (
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    )}
                  </div>
                  {errors.name && (
                    <p className="text-sm text-red-600 flex items-center animate-pulse">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Medical ID Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Medical ID
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <IdCard className={`h-5 w-5 transition-colors duration-300 ${
                        formData.medicalId ? 'text-blue-500' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      type="text"
                      name="medicalId"
                      value={formData.medicalId}
                      readOnly
                      className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl bg-gray-100/50 backdrop-blur-sm transition-all duration-300 cursor-not-allowed ${
                        errors.medicalId 
                          ? 'border-red-400' 
                          : 'border-gray-200'
                      }`}
                      placeholder="Medical ID will be auto-filled"
                    />
                    {formData.medicalId && (
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    )}
                  </div>
                  {selectedMedicalStore && (
                    <p className="text-sm text-blue-600 flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Connected to: {selectedMedicalStore.medicalName} ({selectedMedicalStore.fullName})
                    </p>
                  )}
                  {errors.medicalId && (
                    <p className="text-sm text-red-600 flex items-center animate-pulse">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {errors.medicalId}
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className={`h-5 w-5 transition-colors duration-300 ${
                        formData.email ? 'text-blue-500' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="admin@company.com"
                      className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white focus:scale-[1.02] ${
                        errors.email 
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                    />
                    {formData.email && !errors.email && (
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    )}
                  </div>
                  {errors.email && (
                    <p className="text-sm text-red-600 flex items-center animate-pulse">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className={`h-5 w-5 transition-colors duration-300 ${
                        formData.password ? 'text-blue-500' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create a strong password"
                      className={`w-full pl-12 pr-14 py-4 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white focus:scale-[1.02] ${
                        errors.password 
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center hover:scale-110 transition-transform duration-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                      )}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-600">Password Strength</span>
                        <span className={`text-xs font-semibold ${
                          passwordStrength.strength === 100 ? 'text-green-600' :
                          passwordStrength.strength >= 66 ? 'text-yellow-600' :
                          passwordStrength.strength >= 33 ? 'text-orange-600' :
                          'text-red-600'
                        }`}>
                          {passwordStrength.text}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${passwordStrength.color}`}
                          style={{ width: `${passwordStrength.strength}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  {errors.password && (
                    <p className="text-sm text-red-600 flex items-center animate-pulse">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className={`h-5 w-5 transition-colors duration-300 ${
                        formData.confirmPassword ? 'text-blue-500' : 'text-gray-400'
                      }`} />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm your password"
                      className={`w-full pl-12 pr-14 py-4 border-2 rounded-xl bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white focus:scale-[1.02] ${
                        errors.confirmPassword 
                          ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                          : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center hover:scale-110 transition-transform duration-200"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                      )}
                    </button>
                    {formData.confirmPassword && formData.password === formData.confirmPassword && (
                      <div className="absolute inset-y-0 right-12 pr-2 flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    )}
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600 flex items-center animate-pulse">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl disabled:opacity-70 disabled:cursor-not-allowed relative overflow-hidden"
                  style={{
                    background: isSubmitting 
                      ? 'linear-gradient(45deg, #6b7280, #9ca3af)' 
                      : 'linear-gradient(45deg, #3b82f6, #8b5cf6, #ec4899)'
                  }}
                >
                  <span className={`transition-opacity duration-300 ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}>
                    Create Admin Account
                  </span>
                  {isSubmitting && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                    </div>
                  )}
                </button>

                {/* Footer */}
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-600">
                    Already have an account? 
                    <button
                      type="button"
                      onClick={handleClose}
                      className="font-semibold hover:underline text-blue-600 ml-1 transition-colors duration-200 hover:text-blue-800"
                    >
                      Sign in here
                    </button>
                  </p>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSignup;