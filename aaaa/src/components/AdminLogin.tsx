import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Eye, EyeOff, Mail, Lock, LogIn, Shield, Sparkles } from 'lucide-react';

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: { email: string; password: string }) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsLoading(true);
      
      try {
        const response = await fetch('https://bookingappoinment-1.onrender.com/api/admin/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });

        const data = await response.json();

        if (response.ok) {
          // Store token and admin data in localStorage
          if (data.token) {
            localStorage.setItem('token', data.token);
          }
          if (data.admin) {
            localStorage.setItem('adminData', JSON.stringify(data.admin));
          }
          
          // Dispatch custom event to notify other components
          window.dispatchEvent(new Event('adminLogin'));
          
          alert(data.message || 'Login successful!');
          onSubmit?.(data.admin);
          onClose();
          
          // Redirect to admin dashboard
          navigate('/admin-dashboard');
        } else {
          alert(data.error || 'Login failed');
        }
      } catch (error) {
        console.error('Login error:', error);
        alert('Server error: Unable to connect to the server');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClose = () => {
    setFormData({
      email: '',
      password: ''
    });
    setErrors({});
    setShowPassword(false);
    setIsLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Enhanced Background Overlay with Animation */}
      <style>{`
        @keyframes modalSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(-50px) scale(0.9); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.3); }
          50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.6); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .modal-enter { animation: modalSlideIn 0.4s ease-out; }
        .float-animation { animation: float 3s ease-in-out infinite; }
        .pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .shimmer::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shimmer 2s infinite;
        }
        .admin-modal-overlay {
          z-index: 9998 !important;
        }
        .admin-modal-content {
          z-index: 9999 !important;
        }
      `}</style>

      <div 
        className="fixed inset-0 bg-gradient-to-br from-black/60 via-blue-900/20 to-purple-900/30 backdrop-blur-md z-[9998] admin-modal-overlay transition-all duration-500"
        onClick={handleClose}
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/3 w-24 h-24 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-full blur-lg animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>
      </div>
      
       {/* Enhanced Modal */}
       <div className="fixed inset-0 z-[9999] admin-modal-content flex items-center justify-center p-4">
        <div className="relative bg-gradient-to-br from-white via-blue-50/30 to-green-50/20 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto transform transition-all duration-500 modal-enter border border-white/20">
          
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-green-200/30 to-emerald-200/30 rounded-full blur-lg"></div>
          
          {/* Enhanced Header */}
          <div className="relative flex items-center justify-between p-8 border-b border-gradient-to-r from-gray-200/50 via-blue-200/50 to-green-200/50">
            <div className="flex items-center space-x-4">
              <div className="relative float-animation">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-green-500 shadow-xl pulse-glow">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-bounce"></div>
              </div>
              <div>
                <h2 className="text-2xl font-black bg-gradient-to-r from-gray-800 via-blue-700 to-green-700 bg-clip-text text-transparent">Admin Portal</h2>
                <div className="flex items-center space-x-2 mt-1">
                  <p className="text-sm text-gray-600 font-semibold">Secure Access Required</p>
                  <Sparkles className="h-3 w-3 text-blue-500 animate-pulse" />
                </div>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="group p-3 hover:bg-gradient-to-br hover:from-red-50 hover:to-pink-50 rounded-xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-0.5"
            >
              <X className="h-5 w-5 text-gray-500 group-hover:text-red-500 group-hover:scale-110 transition-all duration-300" />
            </button>
          </div>

          {/* Enhanced Form */}
          <form onSubmit={handleSubmit} className="relative p-8 space-y-6">
            
            {/* Enhanced Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 flex items-center space-x-2">
                <span>Email Address</span>
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 group-focus-within:scale-110 transition-all duration-300" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your admin email"
                  className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 transform focus:scale-[1.02] bg-gradient-to-r from-white to-blue-50/30 ${
                    errors.email 
                      ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' 
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-green-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              </div>
              {errors.email && (
                <div className="flex items-center space-x-2 mt-2 p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg border border-red-200">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-red-600 font-medium">{errors.email}</p>
                </div>
              )}
            </div>

            {/* Enhanced Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 flex items-center space-x-2">
                <span>Password</span>
                <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 group-focus-within:scale-110 transition-all duration-300" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your secure password"
                  className={`w-full pl-12 pr-14 py-4 border-2 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 transform focus:scale-[1.02] bg-gradient-to-r from-white to-green-50/30 ${
                    errors.password 
                      ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' 
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center group"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 group-hover:scale-110 transition-all duration-300" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 group-hover:scale-110 transition-all duration-300" />
                  )}
                </button>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-500/5 to-blue-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              </div>
              {errors.password && (
                <div className="flex items-center space-x-2 mt-2 p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg border border-red-200">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-red-600 font-medium">{errors.password}</p>
                </div>
              )}
            </div>

            {/* Enhanced Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="relative w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 shadow-2xl hover:shadow-3xl bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 hover:from-blue-600 hover:via-purple-600 hover:to-green-600 overflow-hidden shimmer"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Authenticating...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-3">
                  <LogIn className="h-5 w-5" />
                  <span>Access Admin Panel</span>
                </div>
              )}
              <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity duration-500"></div>
            </button>

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 via-purple-50/50 to-green-50 rounded-xl border border-blue-200/50">
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-semibold text-blue-800">Secure Connection</p>
                  <p className="text-xs text-blue-600 mt-1">Your login credentials are protected with end-to-end encryption</p>
                </div>
              </div>
            </div>

          </form>

          {/* Enhanced Footer */}
          <div className="relative px-8 pb-8">
            <div className="text-center p-4 bg-gradient-to-r from-gray-50 via-blue-50/50 to-green-50/50 rounded-xl border border-gray-200/50">
              <p className="text-sm text-gray-600">
                Need admin access? 
                <button
                  onClick={handleClose}
                  className="font-bold hover:underline text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 ml-1 hover:scale-105 transition-transform duration-300 inline-block"
                >
                  Request Permission
                </button>
              </p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
                <p className="text-xs text-gray-500">Powered by MediCare Security</p>
                <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-3xl flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                  <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-green-500 rounded-full animate-spin mx-auto" style={{animationDelay: '0.5s', animationDirection: 'reverse'}}></div>
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-800">Verifying Credentials</p>
                  <p className="text-sm text-gray-600 mt-1">Please wait while we authenticate your access...</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default AdminLogin;
