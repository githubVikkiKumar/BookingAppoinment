import React, { useState } from 'react';

const DoctorRegistrationModal: React.FC<{
  onClose: () => void;
  onSubmit: (e: React.MouseEvent<HTMLButtonElement>) => void;
}> = ({ onClose, onSubmit }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const name = (document.getElementById('doctor-name') as HTMLInputElement)?.value;
    const email = (document.getElementById('doctor-email') as HTMLInputElement)?.value;
    const phone = (document.getElementById('doctor-phone') as HTMLInputElement)?.value;
    const password = (document.getElementById('doctor-password') as HTMLInputElement)?.value;
    const confirmPassword = (document.getElementById('doctor-confirm-password') as HTMLInputElement)?.value;

    if (!name || !email || !phone || !password || !confirmPassword) {
      alert('All fields are required');
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      // Fixed API endpoint to match server routes  
      const response = await fetch('http://localhost:5000/api/doctors/register-doctor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, phone, password, confirmPassword }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert(data.message || 'Doctor registered successfully and is pending approval!');
        onSubmit(e);
        onClose();
      } else {
        console.error('Error response:', data);
        alert(data.error || 'Failed to register doctor');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Server error: Unable to connect to the server');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setIsLoading(true);
    
    try {
      // Real Google OAuth flow - redirect to Google
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '47429239553-37fjsd9gbpf5prfem5hs6n473j5696bm.apps.googleusercontent.com';
      
      console.log('Google Client ID from env:', clientId);
      console.log('All env vars:', import.meta.env);
      
      if (clientId === 'YOUR_GOOGLE_CLIENT_ID') {
        // Show setup instructions if no Google Client ID
        alert('🔧 Google OAuth Setup Required\n\nTo enable real Google Sign-Up:\n1. Get Google Client ID from Google Cloud Console\n2. Add VITE_GOOGLE_CLIENT_ID to .env file\n3. Restart the application\n\nFor now, please use the regular registration form above.');
        setIsLoading(false);
        return;
      }
      
      // Store the user type for after Google callback
      localStorage.setItem('pendingGoogleAuth', 'doctor');
      
      // Redirect to Google OAuth - this is how real websites do it
      const redirectUri = encodeURIComponent('http://localhost:5173'); // Remove trailing slash to match Google Cloud Console
      const scope = encodeURIComponent('email profile');
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=select_account`;
      
      console.log('Redirecting to Google OAuth:', googleAuthUrl);
      // This redirects to real Google login page
      window.location.href = googleAuthUrl;
      
    } catch (error) {
      console.error('Google Doctor Sign-Up error:', error);
      alert('❌ Google Doctor Sign-Up Error\n\nFailed to initialize Google OAuth. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Enhanced Header with Glass Effect */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 rounded-t-2xl overflow-hidden">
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0016.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 002 8.5c0 2.29 1.51 4.04 3 5.5l7 7 7-7z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6" />
              </svg>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-1">Doctor Registration</h2>
              <p className="text-blue-100 text-base font-medium">Join our elite medical network</p>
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
          {/* Full Name Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-blue-100 p-2 rounded-lg group-focus-within:bg-blue-200 transition-all duration-200">
                <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <input
              type="text"
              id="doctor-name"
              className="w-full pl-16 pr-5 py-5 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-blue-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Full Name"
              required
            />
            <label
              htmlFor="doctor-name"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-blue-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Full Name
            </label>
          </div>

          {/* Email Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-green-100 p-2 rounded-lg group-focus-within:bg-green-200 transition-all duration-200">
                <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <input
              type="email"
              id="doctor-email"
              className="w-full pl-16 pr-5 py-5 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-green-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Email Address"
              required
            />
            <label
              htmlFor="doctor-email"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-green-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Email Address
            </label>
          </div>

          {/* Phone Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-purple-100 p-2 rounded-lg group-focus-within:bg-purple-200 transition-all duration-200">
                <svg className="h-5 w-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
            </div>
            <input
              type="tel"
              id="doctor-phone"
              className="w-full pl-16 pr-5 py-5 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-purple-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Phone Number"
              required
            />
            <label
              htmlFor="doctor-phone"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-purple-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Phone Number
            </label>
          </div>

          {/* Password Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-orange-100 p-2 rounded-lg group-focus-within:bg-orange-200 transition-all duration-200">
                <svg className="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              id="doctor-password"
              minLength={8}
              className="w-full pl-16 pr-14 py-5 border-2 border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-orange-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Password"
              required
            />
            <label
              htmlFor="doctor-password"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-orange-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Password
            </label>
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-5 flex items-center text-gray-400 hover:text-orange-600 transition-colors duration-200"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* Confirm Password Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
              <div className="bg-teal-100 p-2 rounded-lg group-focus-within:bg-teal-200 transition-all duration-200">
                <svg className="h-5 w-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="doctor-confirm-password"
              minLength={8}
              className="w-full pl-16 pr-14 py-5 border-2 border-gray-200 rounded-2xl focus:border-teal-500 focus:ring-0 transition-all duration-300 bg-white focus:bg-teal-50/30 text-gray-900 placeholder-transparent peer shadow-sm hover:shadow-md focus:shadow-lg text-lg"
              placeholder="Confirm Password"
              required
            />
            <label
              htmlFor="doctor-confirm-password"
              className="absolute left-16 top-5 text-gray-500 transition-all duration-300 peer-placeholder-shown:top-5 peer-placeholder-shown:text-lg peer-focus:-top-3 peer-focus:left-4 peer-focus:text-sm peer-focus:text-teal-600 peer-focus:bg-white peer-focus:px-3 peer-focus:font-semibold peer-valid:-top-3 peer-valid:left-4 peer-valid:text-sm peer-valid:bg-white peer-valid:px-3 peer-valid:font-semibold rounded-md"
            >
              Confirm Password
            </label>
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-5 flex items-center text-gray-400 hover:text-teal-600 transition-colors duration-200"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {/* Buttons */}
          <div className="flex space-x-4 pt-6">
            <button
              type="button"
              className="flex-1 px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 font-semibold text-lg shadow-sm hover:shadow-md transform hover:scale-105"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isLoading}
              className="flex-1 px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white rounded-2xl hover:from-blue-700 hover:via-blue-800 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 font-semibold text-lg disabled:opacity-70 disabled:transform-none relative overflow-hidden"
              onClick={handleSubmit}
            >
              {isLoading && (
                <div className="absolute inset-0 bg-white/20 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
                Register as Doctor
              </span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-medium">Or register with</span>
            </div>
          </div>

          {/* Google Sign-Up Button */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={isLoading}
            className="w-full px-8 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-2xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-300 shadow-sm hover:shadow-md transform hover:scale-105 font-semibold text-lg disabled:opacity-70 disabled:transform-none flex items-center justify-center space-x-3"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Sign up with Google</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default DoctorRegistrationModal;