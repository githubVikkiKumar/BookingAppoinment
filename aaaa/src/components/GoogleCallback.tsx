import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const GoogleCallback: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleGoogleCallback = async () => {
      try {
        // Get the authorization code from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');

        if (error) {
          setError('Google authentication was cancelled or failed');
          setLoading(false);
          return;
        }

        if (!code) {
          setError('No authorization code received from Google');
          setLoading(false);
          return;
        }

        // Get the user type from localStorage
        const userType = localStorage.getItem('pendingGoogleAuth');
        if (!userType) {
          setError('No pending authentication found');
          setLoading(false);
          return;
        }

        // Determine the correct API endpoint based on user type
        let endpoint = '';
        switch (userType) {
          case 'user':
            endpoint = 'http://localhost:5000/api/auth/google-user';
            break;
          case 'doctor':
            endpoint = 'http://localhost:5000/api/auth/google-doctor';
            break;
          default:
            setError('Invalid user type');
            setLoading(false);
            return;
        }

        // Send the authorization code to the backend
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code }),
        });

        const data = await response.json();

        if (response.ok) {
          // Save token and user data
          localStorage.setItem("token", data.token);
          
          // Save user data based on type
          if (userType === 'user') {
            localStorage.setItem("userData", JSON.stringify(data.user));
            navigate('/patient-dashboard');
          } else if (userType === 'doctor') {
            localStorage.setItem("doctorData", JSON.stringify(data.user));
            navigate('/doctor-dashboard');
          }

          // Clear pending auth
          localStorage.removeItem('pendingGoogleAuth');
          
          // Dispatch auth change event
          window.dispatchEvent(new Event('authChanged'));
          
          // Show success message
          alert(`Successfully registered as ${userType} with Google!`);
          
        } else {
          setError(data.error || 'Google authentication failed');
        }
      } catch (error) {
        console.error('Google callback error:', error);
        setError('Failed to complete Google authentication');
      } finally {
        setLoading(false);
      }
    };

    handleGoogleCallback();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Completing Google Sign-Up</h2>
            <p className="text-gray-600">Please wait while we set up your account...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Authentication Failed</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default GoogleCallback;
