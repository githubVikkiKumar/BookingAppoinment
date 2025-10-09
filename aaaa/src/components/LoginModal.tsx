import React, { useState } from 'react';

const LoginModal: React.FC<{
  onClose: () => void;
  onSubmit: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onSwitchToSignup: () => void;
  onSwitchToForgot: () => void;
}> = ({ onClose, onSubmit, onSwitchToSignup, onSwitchToForgot }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const email = (document.getElementById('login-email') as HTMLInputElement)?.value;
    const password = (document.getElementById('login-password') as HTMLInputElement)?.value;

    if (!email || !password) {
      alert('Email and password are required');
      setIsLoading(false);
      return;
    }


    try {
      // First try regular login
      const response = await fetch('https://bookingappoinment-1.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        // Save token for all user types
        localStorage.setItem("token", data.token);

        // Role-based handling
        if (data.role === "superadmin") {
          // SuperAdmin login
          localStorage.setItem("adminData", JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          
          // Redirect to SuperAdmin dashboard
          window.location.href = "/superadmin";
          return;
        } else if (data.role === "admin") {
          // Regular admin login
          localStorage.setItem("adminData", JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          
          // Redirect to admin dashboard
          window.location.href = "/admin-dashboard";
          return;
        } else if (data.role === "pending-doctor") {
          // Pending doctor - redirect to profile completion to show status
          localStorage.setItem("doctorEmail", data.user.email);
          localStorage.setItem("pendingDoctorData", JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          
          // Redirect to profile completion page to show approval status
          window.location.href = "/doctor-profile-completion";
          return;
        } else if (data.role === "doctor") {
          localStorage.setItem("doctorData", JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          // Check if we're in appointment context
          const currentUrl = window.location.pathname;
          if (currentUrl.includes('/appointment/')) {
            alert('Doctors cannot book appointments for themselves. Redirecting to dashboard.');
            window.location.href = "/doctor-dashboard";
          } else {
            window.location.href = "/doctor-dashboard";
          }
        } else if (data.role === "user") {
          localStorage.setItem("userData", JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          
          // Check if we're in appointment context
          const currentUrl = window.location.pathname;
          if (currentUrl.includes('/appointment/')) {
            // For users, continue with the appointment flow
            console.log('User logged in successfully, continuing appointment flow...');
            setIsLoading(false);
          } else {
            // Redirect to patient dashboard
            window.location.href = "/patient-dashboard";
          }
          
          // Call onSubmit to trigger the appointment booking flow
          setTimeout(() => {
            onSubmit(e);
          }, 100); // Small delay to ensure localStorage is updated
          return; // Don't set loading to false again
        }

      } else {
        console.error('Login failed:', data);
        alert(data.error || 'Invalid email or password');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Server error: Unable to connect to the server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Enhanced Header with Glass Effect */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-700 to-blue-800 p-8 rounded-t-2xl overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white rounded-full animate-pulse"></div>
          <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white rounded-full animate-pulse delay-300"></div>
          <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white rounded-full animate-pulse delay-700"></div>
        </div>
        
        {/* Glass Morphism Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent backdrop-blur-sm"></div>
        
        {/* Header Content */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center space-x-5">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md shadow-lg border border-white/20">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-10 h-10 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">Welcome Back</h2>
              <p className="text-indigo-100 text-base font-medium">Sign in to your account</p>
            </div>
          </div>
          <button 
            className="text-white hover:bg-white/20 p-3 rounded-xl transition-all duration-300 hover:scale-110 backdrop-blur-sm"
            onClick={onClose}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-7 h-7">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Enhanced Form */}
      <div className="p-8 bg-gradient-to-b from-gray-50 to-white">
        <div className="space-y-7">
          {/* Email Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-indigo-100 p-2 rounded-lg group-focus-within:bg-indigo-200 transition-all duration-200">
                <svg className="h-5 w-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <input
              type="email"
              id="login-email"
              name="email"
              className="w-full pl-16 pr-5 py-5 border-2 border-gray-200 rounded-2xl focus:border-indigo-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-indigo-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Email Address"
              required
            />
            <label
              htmlFor="login-email"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-indigo-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Email Address
            </label>
          </div>

          {/* Password Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-purple-100 p-2 rounded-lg group-focus-within:bg-purple-200 transition-all duration-200">
                <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
            <input
              type="password"
              id="login-password"
              name="password"
              minLength={8}
              className="w-full pl-16 pr-5 py-5 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-purple-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Password"
              required
            />
            <label
              htmlFor="login-password"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-purple-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Password
            </label>
          </div>

          {/* Form Options */}
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative">
                <input type="checkbox" className="sr-only" />
                <div className="w-5 h-5 border-2 border-gray-300 rounded bg-white group-hover:border-indigo-400 transition-colors duration-200"></div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <svg className="w-3 h-3 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <span className="text-gray-600 font-medium">Remember me</span>
            </label>
            <button 
              type="button" 
              className="text-indigo-600 hover:text-indigo-800 font-semibold transition-colors duration-200"
              onClick={onSwitchToForgot}
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full px-8 py-5 bg-gradient-to-r from-indigo-600 via-purple-700 to-blue-700 text-white rounded-2xl hover:from-indigo-700 hover:via-purple-800 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 font-semibold text-lg disabled:opacity-70 disabled:transform-none relative overflow-hidden"
          >
            {isLoading && (
              <div className="absolute inset-0 bg-white/20 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </span>
          </button>

          {/* Footer */}
          <div className="text-center pt-4">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button 
                type="button" 
                className="text-indigo-600 hover:text-indigo-800 font-semibold transition-colors duration-200"
                onClick={onSwitchToSignup}
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>

    </>
  );
};

export default LoginModal;
