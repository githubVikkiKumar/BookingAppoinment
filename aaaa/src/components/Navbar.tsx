import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

interface NavbarProps {
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  isSignUpDropdownOpen: boolean;
  toggleSignUpDropdown: () => void;
  openModal: (type: 'doctor' | 'user' | 'login') => void;
}

const Navbar: React.FC<NavbarProps> = ({
  isMobileMenuOpen,
  toggleMobileMenu,
  isSignUpDropdownOpen,
  toggleSignUpDropdown,
  openModal,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('userData');
      const doctorData = localStorage.getItem('doctorData');
      const adminData = localStorage.getItem('adminData');

      if (token) {
        let name = '';
        let role = '';
        if (adminData) {
          const a = JSON.parse(adminData);
          name = a?.name || '';
          role = a?.role || 'admin';
          console.log('Navbar initial load - SuperAdmin data:', a, 'role:', role);
        } else if (userData) {
          const u = JSON.parse(userData);
          name = u?.name || '';
          role = 'user';
        } else if (doctorData) {
          const d = JSON.parse(doctorData);
          name = d?.name || '';
          role = 'doctor';
        }
        if (name) {
          setDisplayName(name);
          setUserRole(role);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch {
      setIsAuthenticated(false);
    }
  }, []);

  // Function to get the appropriate dashboard route based on user role
  const getDashboardRoute = () => {
    switch (userRole) {
      case 'superadmin':
        return '/superadmin';
      case 'doctor':
        return '/doctor-dashboard';
      case 'user':
      default:
        return '/patient-dashboard';
    }
  };

  // React to login/logout changes across the app
  useEffect(() => {
    const handler = () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('userData');
        const doctorData = localStorage.getItem('doctorData');
        const adminData = localStorage.getItem('adminData');
        if (!token) {
          setIsAuthenticated(false);
          setDisplayName('');
          setUserRole('');
          return;
        }
        let name = '';
        let role = '';
        if (adminData) {
          const a = JSON.parse(adminData);
          name = a?.name || '';
          role = a?.role || 'admin';
          console.log('Navbar auth handler - SuperAdmin data:', a, 'role:', role);
        } else if (userData) {
          name = (JSON.parse(userData)?.name) || '';
          role = 'user';
        } else if (doctorData) {
          name = (JSON.parse(doctorData)?.name) || '';
          role = 'doctor';
        }
        setDisplayName(name);
        setUserRole(role);
        setIsAuthenticated(!!name);
      } catch {
        setIsAuthenticated(false);
        setDisplayName('');
        setUserRole('');
      }
    };
    window.addEventListener('storage', handler);
    window.addEventListener('authChanged', handler as EventListener);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('authChanged', handler as EventListener);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('doctorData');
    localStorage.removeItem('adminData');
    setIsAuthenticated(false);
    setDisplayName('');
    navigate('/');
  };
  // Debug logs
  console.log('Navbar render - userRole:', userRole, 'pathname:', location.pathname);
  
  // Hide navbar ONLY when on SuperAdmin page (regardless of user role for safety)
  if (location.pathname === '/superadmin') {
    console.log('Hiding navbar on SuperAdmin page');
    return null;
  }

  return (
    <nav className="sticky top-0 z-[1000] backdrop-blur-xl bg-white/95 border-b border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.15)] animate-[slideDown_0.5s_ease-out]">
      <div className="max-w-[1200px] mx-auto px-5">
        <div className="flex items-center justify-between h-[70px]">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex items-center gap-3 cursor-pointer">
              <svg className="w-10 h-10 transition-transform duration-300 hover:rotate-[360deg] hover:scale-110" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L4 6V18L12 22L20 18V6L12 2Z" fill="#3B82F6" stroke="#3B82F6" strokeWidth="1.5" />
                <path d="M12 6L12 18" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                <path d="M7 9L17 15" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M17 9L7 15" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="text-[24px] font-bold text-[#2d3748] tracking-[-0.5px]">
                Worldwide<span className="bg-gradient-to-br from-indigo-400 to-purple-600 bg-clip-text text-transparent">Health</span>
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex gap-8">
            <Link to="/" className="relative text-[#4a5568] font-medium text-[18px] py-2 transition hover:-translate-y-0.5 hover:text-indigo-500 after:content-[''] after:absolute after:-bottom-0.5 after:left-1/2 after:w-0 after:h-[2px] after:bg-gradient-to-br after:from-indigo-400 after:to-purple-600 after:-translate-x-1/2 hover:after:w-full">Home</Link>
            <Link to="/doctors" className="relative text-[#4a5568] font-medium text-[18px] py-2 transition hover:-translate-y-0.5 hover:text-indigo-500 after:content-[''] after:absolute after:-bottom-0.5 after:left-1/2 after:w-0 after:h-[2px] after:bg-gradient-to-br after:from-indigo-400 after:to-purple-600 after:-translate-x-1/2 hover:after:w-full">Doctors</Link>
            <Link to="/specialties" className="relative text-[#4a5568] font-medium text-[18px] py-2 transition hover:-translate-y-0.5 hover:text-indigo-500 after:content-[''] after:absolute after:-bottom-0.5 after:left-1/2 after:w-0 after:h-[2px] after:bg-gradient-to-br after:from-indigo-400 after:to-purple-600 after:-translate-x-1/2 hover:after:w-full">Specialties</Link>
            <Link to="/about" className="relative text-[#4a5568] font-medium text-[18px] py-2 transition hover:-translate-y-0.5 hover:text-indigo-500 after:content-[''] after:absolute after:-bottom-0.5 after:left-1/2 after:w-0 after:h-[2px] after:bg-gradient-to-br after:from-indigo-400 after:to-purple-600 after:-translate-x-1/2 hover:after:w-full">About</Link>
            <Link to="/contact" className="relative text-[#4a5568] font-medium text-[18px] py-2 transition hover:-translate-y-0.5 hover:text-indigo-500 after:content-[''] after:absolute after:-bottom-0.5 after:left-1/2 after:w-0 after:h-[2px] after:bg-gradient-to-br after:from-indigo-400 after:to-purple-600 after:-translate-x-1/2 hover:after:w-full">Contact</Link>
          </div>

          {/* Right Side - Auth Buttons or User Info */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardRoute()}
                  className="px-4 py-2 rounded-xl border-2 border-indigo-200 text-indigo-600 font-semibold text-[16px] hover:bg-indigo-50 transition"
                >
                  My Dashboard
                </Link>
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl border-2 border-[#e2e8f0] bg-white">
                  <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-semibold">
                    {displayName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-[#2d3748] font-semibold text-[16px]">{displayName}</span>
                </div>
                <button
                  className="px-4 py-2 rounded-xl border-2 border-red-200 text-red-600 font-semibold text-[16px] hover:bg-red-50"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="px-6 py-3 rounded-xl border-2 border-[#e2e8f0] text-[#4a5568] font-semibold text-[18px] transition hover:-translate-y-0.5 hover:bg-[#f7fafc] hover:border-[#cbd5e0] hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)]"
                  onClick={() => openModal('login')}
                >
                  Login
                </button>
                <div className="relative">
                  <button
                    className="px-6 py-3 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-600 text-white font-semibold text-[18px] shadow-[0_4px_15px_rgba(102,126,234,0.3)] flex items-center gap-2"
                    onClick={toggleSignUpDropdown}
                  >
                    Sign Up
                    <svg
                      className={`${isSignUpDropdownOpen ? 'rotate-180' : ''} w-4 h-4 transition-transform`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  <div className={`${isSignUpDropdownOpen ? 'opacity-100 visible translate-y-0 scale-100' : 'opacity-0 invisible -translate-y-2 scale-95'} absolute top-[calc(100%+8px)] right-0 min-w-[220px] rounded-2xl border border-white/20 bg-white shadow-[0_20px_40px_rgba(0,0,0,0.15)] backdrop-blur-xl transition`}>
                    <button
                      className="flex items-center gap-3 w-full px-5 py-4 text-left text-[#4a5568] font-medium text-[14px] hover:bg-gradient-to-br hover:from-indigo-400 hover:to-purple-600 hover:text-white transition rounded-t-2xl"
                      onClick={() => openModal('doctor')}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Doctor Registration
                    </button>
                    <button
                      className="flex items-center gap-3 w-full px-5 py-4 text-left text-[#4a5568] font-medium text-[14px] hover:bg-gradient-to-br hover:from-indigo-400 hover:to-purple-600 hover:text-white transition"
                      onClick={() => openModal('user')}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                      User Registration
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-lg hover:bg-indigo-100/30"
            >
              <svg className="w-6 h-6 text-[#4a5568]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${isMobileMenuOpen ? 'block opacity-100 translate-y-0' : 'hidden opacity-0 -translate-y-5'} absolute left-0 right-0 top-full bg-white/95 backdrop-blur-xl border-b border-white/20 shadow-[0_8px_32px_rgba(31,38,135,0.15)] transition`}>
        <div className="p-5">
          <Link to="/" className="block text-[#4a5568] font-medium py-3 border-b border-slate-200/50 transition hover:text-indigo-500 hover:pl-2">Home</Link>
          <Link to="/doctors" className="block text-[#4a5568] font-medium py-3 border-b border-slate-200/50 transition hover:text-indigo-500 hover:pl-2">Doctors</Link>
          <Link to="/specialties" className="block text-[#4a5568] font-medium py-3 border-b border-slate-200/50 transition hover:text-indigo-500 hover:pl-2">Specialties</Link>
          <Link to="/about" className="block text-[#4a5568] font-medium py-3 border-b border-slate-200/50 transition hover:text-indigo-500 hover:pl-2">About</Link>
          <Link to="/contact" className="block text-[#4a5568] font-medium py-3 border-b border-slate-200/50 transition hover:text-indigo-500 hover:pl-2">Contact</Link>

          <div className="mt-5 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-[#e2e8f0] bg-white">
                  <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-semibold">
                    {displayName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-[#2d3748] font-semibold text-[16px]">{displayName}</span>
                </div>
                <Link
                  to={getDashboardRoute()}
                  className="w-full px-5 py-3 rounded-xl border-2 border-indigo-200 text-indigo-600 font-semibold hover:bg-indigo-50 text-center"
                >
                  My Dashboard
                </Link>
                <button
                  className="w-full px-5 py-3 rounded-xl border-2 border-red-200 text-red-600 font-semibold hover:bg-red-50"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="w-full px-5 py-3 rounded-xl border-2 border-[#e2e8f0] text-[#4a5568] font-semibold"
                  onClick={() => openModal('login')}
                >
                  Login
                </button>
                <button
                  className="w-full px-5 py-3 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-600 text-white font-semibold shadow-[0_4px_15px_rgba(102,126,234,0.3)]"
                  onClick={() => openModal('doctor')}
                >
                  Doctor Registration
                </button>
                <button
                  className="w-full px-5 py-3 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-600 text-white font-semibold shadow-[0_4px_15px_rgba(102,126,234,0.3)]"
                  onClick={() => openModal('user')}
                >
                  User Registration
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;