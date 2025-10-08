import React from 'react';

const ForgotPasswordModal: React.FC<{
  onClose: () => void;
  onSubmit: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onSwitchToLogin: () => void;
}> = ({ onClose, onSubmit, onSwitchToLogin }) => {
  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const email = (document.getElementById('forgot-email') as HTMLInputElement)?.value;
    const userType = 'patient';
    
    if (!email) {
      alert('Email is required');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, userType }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert('Password reset link sent to your email!');
        onSubmit(e);
        onClose();
      } else {
        console.error('Forgot password error:', data.error || 'Unknown error', response.status);
        alert(data.error || 'Failed to send reset link');
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Server error: Unable to connect to the server');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-auto overflow-hidden">
      {/* Modal Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 relative">
        <div className="flex items-center">
          <div className="bg-white/20 rounded-full p-3 mr-4">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Reset Password</h2>
            <p className="text-white/80 text-sm mt-1">Enter your email to reset password</p>
          </div>
        </div>
        
        <button 
          className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 rounded-full p-2 transition-colors duration-200" 
          onClick={onClose}
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Modal Form */}
      <div className="p-6">
        {/* Email Input */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <input 
            type="email" 
            id="forgot-email" 
            name="email" 
            required 
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900 placeholder-gray-500"
            placeholder="Enter your email address"
          />
        </div>

        {/* Info Text */}
        <div className="flex items-start space-x-2 mb-6 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
          <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-blue-700">
            We'll send a password reset link to your email address.
          </p>
        </div>

        {/* Submit Button */}
        <button 
          type="button" 
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          onClick={handleSubmit}
        >
          Send Reset Link
        </button>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Remember your password?{' '}
            <button 
              type="button" 
              className="text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors duration-200" 
              onClick={onSwitchToLogin}
            >
              Back to login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;