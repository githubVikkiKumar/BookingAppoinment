import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TopSpecialties from './components/TopSpecialties';
import FeaturedDoctors from './components/FeaturedDoctors';
import HowItWorks from './components/HowItWorks';
import VideoConsultation from './components/VideoConsultation';
import PaymentIntegration from './components/PaymentIntegration';
import Testimonials from './components/Testimonials';
import AppPreview from './components/AppPreview';
import FAQ from './components/FAQ';
import CallToAction from './components/CallToAction';
import Footer from './components/Footer';
import DoctorPage from './components/DoctorPage';
import About from './components/About';
import Contact from './components/Contact';
import LoginModal from './components/LoginModal';
import ForgotPasswordModal from './components/ForgotPasswordModal';
import UserRegistrationModal from './components/UserRegistrationModal';
import DoctorRegistrationModal from './components/DoctorRegistrationModal';
import DoctorDashboard from './components/DoctorDashboard';
import PatientDashboard from './components/PatientDashboard';
import AppProvider from './context/AppContext';
import AdminDashboard from './components/AdminDashboard';
import AddToCart from './components/AddToCart';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import OrdersPage from './components/OrdersPage';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentFailure from './components/PaymentFailure';
import DoctorProfileCompletion from './components/DoctorProfileCompletion';

import AppointmentBooking from './components/AppointmentBooking';
import AppointmentSuccess from './components/AppointmentSuccess';
import VideoRoom from './components/VideoRoom';
import GoogleCallback from './components/GoogleCallback';
import SuperAdmin from './components/SuperAdmin';

// Component to handle Google OAuth callback on home page
const GoogleOAuthHandler: React.FC = () => {
  useEffect(() => {
    const handleGoogleAuth = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const error = urlParams.get('error');

      if (error) {
        console.error('Google OAuth error:', error);
        alert(`Google authentication failed: ${error}`);
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (!code) {
        return; // No Google OAuth callback, normal page load
      }

      const userType = localStorage.getItem('pendingGoogleAuth');
      if (!userType) {
        console.error('Pending Google Auth user type missing.');
        alert('User type not found. Cannot complete Google Sign-Up.');
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      try {
        let endpoint = '';
        let storageKey = '';
        let redirectPath = '';

        switch (userType) {
          case 'user':
            endpoint = 'https://bookingappoinment-1.onrender.com//api/auth/google-user';
            storageKey = 'userData';
            redirectPath = '/patient-dashboard';
            break;
          case 'doctor':
            endpoint = 'https://bookingappoinment-1.onrender.com//api/auth/google-doctor';
            storageKey = 'doctorData';
            redirectPath = '/doctor-dashboard';
            break;
          default:
            alert('Invalid user type for Google Sign-Up.');
            return;
        }

        console.log('Making request to:', endpoint);
        console.log('Request payload:', { code });

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code }),
        });

        console.log('Response received:', { status: response.status, statusText: response.statusText });

        const data = await response.json();

        console.log('Google OAuth response:', { status: response.status, data });

        if (response.ok) {
          localStorage.setItem("token", data.token);
          localStorage.setItem(storageKey, JSON.stringify(data.user));
          window.dispatchEvent(new Event('authChanged'));
          
          alert(`✅ Google Sign-Up Successful!\n\nWelcome ${data.user.name}!\n\nRedirecting to dashboard...`);
          
          // Clean URL and redirect
          window.history.replaceState({}, document.title, window.location.pathname);
          window.location.href = redirectPath;
        } else {
          console.error('Google OAuth failed:', { status: response.status, error: data.error, message: data.message });
          alert(`❌ Google Sign-Up Failed\n\nStatus: ${response.status}\nError: ${data.error || 'Unknown error'}\nMessage: ${data.message || 'No message'}`);
          // Clean URL
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } catch (err) {
        console.error('Google Sign-Up network error:', err);
        const error = err as Error;
        console.error('Error details:', {
          message: error.message,
          name: error.name,
          stack: error.stack
        });
        
        let errorMessage = '❌ Google Sign-Up Error\n\n';
        if (error.message.includes('fetch')) {
          errorMessage += 'Backend server connection failed.\n\nPlease ensure:\n1. Backend server is running on http://localhost:5000\n2. Check browser console for details\n\nError: ' + error.message;
        } else {
          errorMessage += 'Network error: ' + error.message;
        }
        
        alert(errorMessage);
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } finally {
        localStorage.removeItem('pendingGoogleAuth'); // Clean up
      }
    };

    handleGoogleAuth();
  }, []);

  return null; // This component doesn't render anything
};

// Component to conditionally show navbar
const ConditionalNavbar: React.FC<{
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  isSignUpDropdownOpen: boolean;
  toggleSignUpDropdown: () => void;
  openModal: (type: 'doctor' | 'user' | 'login') => void;
}> = (props) => {
  const location = useLocation();
  
  // Don't show navbar on dashboard pages, add-to-cart page, cart page, checkout page, orders page, and payment pages
  if (location.pathname.includes('dashboard') || 
      location.pathname.includes('add-to-cart') || 
      location.pathname === '/cart' ||
      location.pathname === '/checkout' ||
      location.pathname === '/orders' ||
      location.pathname.includes('payment-')) {
    return null;
  }
  
  return <Navbar {...props} />;
};

const App: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isSignUpDropdownOpen, setIsSignUpDropdownOpen] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<'doctor' | 'user' | 'login' | null>(null);
  const [loginMode, setLoginMode] = useState<'login' | 'signup' | 'forgot'>('login');

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleSignUpDropdown = (): void => {
    setIsSignUpDropdownOpen(!isSignUpDropdownOpen);
  };

  const openModal = (type: 'doctor' | 'user' | 'login'): void => {
    setActiveModal(type);
    setLoginMode('login');
    setIsSignUpDropdownOpen(false);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (): void => {
    setActiveModal(null);
    setLoginMode('login');
    document.body.style.overflow = 'auto';
  };

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>, type: 'doctor' | 'user' | 'login' | 'signup' | 'forgot'): void => {
    e.preventDefault();
    console.log(`${type} submitted`);
    if (type === 'forgot') {
      alert('Password reset link sent to your email!');
    }
    closeModal();
  };

  const switchLoginMode = (mode: 'login' | 'signup' | 'forgot'): void => {
    setLoginMode(mode);
  };

  return (
    <AppProvider>
      <Router>
        <div className="app-container flex flex-col min-h-screen">
          <ConditionalNavbar
            isMobileMenuOpen={isMobileMenuOpen}
            toggleMobileMenu={toggleMobileMenu}
            isSignUpDropdownOpen={isSignUpDropdownOpen}
            toggleSignUpDropdown={toggleSignUpDropdown}
            openModal={openModal}
          />
          <div className="main-content flex-1">
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <GoogleOAuthHandler />
                    <Hero videoSrc="https://videocdn.cdnpk.net/videos/c9aa8955-571a-54a1-95ab-da12fa8d9a1f/horizontal/previews/watermarked/large.mp4" />
                    <TopSpecialties />
                    <FeaturedDoctors />
                    <HowItWorks />
                    <VideoConsultation />
                    <PaymentIntegration />
                    <Testimonials />
                    <AppPreview />
                    <FAQ />
                    <CallToAction />
                    <Footer />
                  </>
                }
              />
              <Route path="/doctors" element={<DoctorPage />} />
              <Route path="/specialties" element={<TopSpecialties />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
              <Route path="/doctor-profile-completion" element={<DoctorProfileCompletion />} />
              <Route path="/patient-dashboard" element={<PatientDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/superadmin" element={<SuperAdmin />} />
              <Route path="/appointment/:doctorId" element={<AppointmentBooking />} />
              <Route path="/appointment-success" element={<AppointmentSuccess />} />
              <Route path="/video-room/:roomId" element={<VideoRoom />} />
              <Route path="/add-to-cart" element={<AddToCart />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/payment-failure" element={<PaymentFailure />} />
              <Route path="/auth/google/callback" element={<GoogleCallback />} />
            </Routes>
          </div>

          {/* Modal Overlay */}
          {activeModal && (
            <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-[1000]" onClick={closeModal}>
              <div className="modal-content bg-white/95 backdrop-blur-xl p-6 rounded-2xl w-11/12 max-w-md max-h-[90vh] overflow-y-auto shadow-[0_20px_40px_rgba(0,0,0,0.15)]" onClick={(e) => e.stopPropagation()}>
                {activeModal === 'login' && loginMode === 'login' && (
                  <LoginModal
                    onClose={closeModal}
                    onSubmit={(e) => handleSubmit(e, 'login')}
                    onSwitchToSignup={() => switchLoginMode('signup')}
                    onSwitchToForgot={() => switchLoginMode('forgot')}
                  />
                )}
                {activeModal === 'login' && loginMode === 'signup' && (
                  <UserRegistrationModal
                    onClose={closeModal}
                    onSubmit={(e) => handleSubmit(e, 'signup')}
                  />
                )}
                {activeModal === 'login' && loginMode === 'forgot' && (
                  <ForgotPasswordModal
                    onClose={closeModal}
                    onSubmit={(e) => handleSubmit(e, 'forgot')}
                    onSwitchToLogin={() => switchLoginMode('login')}
                  />
                )}
                {activeModal === 'doctor' && (
                  <DoctorRegistrationModal
                    onClose={closeModal}
                    onSubmit={(e) => handleSubmit(e, 'doctor')}
                  />
                )}
                {activeModal === 'user' && (
                  <UserRegistrationModal
                    onClose={closeModal}
                    onSubmit={(e) => handleSubmit(e, 'user')}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;
