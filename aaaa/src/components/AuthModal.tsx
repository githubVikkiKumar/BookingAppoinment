import React, { useState, useEffect } from 'react';
import './auth-modal.css';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab: 'login' | 'signup' | 'forgot';
  enableRoleSelection?: boolean;
  role?: 'doctor' | 'user' | null;
  onLogin: (data: { email: string; password: string; role: 'doctor' | 'user' | null }) => Promise<void>;
  onSignup: (data: { name: string; email: string; phone?: string; password: string; confirmPassword: string; role: 'doctor' | 'user' | null }) => Promise<void>;
  onForgotPassword?: (data: { email: string }) => Promise<void>;
}

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab,
  enableRoleSelection = false,
  role = null,
  onLogin,
  onSignup,
  onForgotPassword,
}) => {
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>(defaultTab);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: role,
    rememberMe: false,
    agreeTerms: false,
  });

  useEffect(() => {
    setTab(defaultTab);
    setFormData((prev) => ({ ...prev, role }));
  }, [defaultTab, role]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRoleChange = (selectedRole: 'doctor' | 'user') => {
    setFormData((prev) => ({ ...prev, role: selectedRole }));
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (tab === 'login') {
      await onLogin({
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
    } else if (tab === 'signup') {
      await onSignup({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role,
      });
    } else if (tab === 'forgot' && onForgotPassword) {
      await onForgotPassword({ email: formData.email });
    }
  };

  const switchTab = (newTab: 'login' | 'signup' | 'forgot') => {
    setTab(newTab);
    setFormData((prev) => ({
      ...prev,
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      rememberMe: false,
      agreeTerms: false,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content enhanced-modal attractive-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header enhanced-header attractive-header">
          <div className="modal-icon">
            {tab === 'login' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            ) : tab === 'signup' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            )}
          </div>
          <div>
            <h2 className="modal-title">
              {tab === 'login' ? 'Welcome Back' : tab === 'signup' ? (formData.role === 'doctor' ? 'Doctor Registration' : 'Patient Registration') : 'Reset Password'}
            </h2>
            <p className="modal-subtitle">
              {tab === 'login' ? 'Sign in to your account' : tab === 'signup' ? 'Join our healthcare platform' : 'Enter your email to reset password'}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal-form enhanced-form attractive-form">
          {enableRoleSelection && tab === 'signup' && (
            <div className="role-selection">
              <button
                className={`role-btn ${formData.role === 'doctor' ? 'active' : ''}`}
                onClick={() => handleRoleChange('doctor')}
              >
                Doctor
              </button>
              <button
                className={`role-btn ${formData.role === 'user' ? 'active' : ''}`}
                onClick={() => handleRoleChange('user')}
              >
                Patient
              </button>
            </div>
          )}

          {tab === 'login' && (
            <>
              <div className="form-group floating-label attractive-input">
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="login-email">Email Address</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <div className="form-group floating-label attractive-input">
                <input
                  type="password"
                  id="login-password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  minLength={8}
                  required
                />
                <label htmlFor="login-password">Password</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
              <div className="form-options attractive-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                  />
                  <span className="checkmark"></span>
                  Remember me
                </label>
                <button type="button" className="forgot-link" onClick={() => switchTab('forgot')}>
                  Forgot Password?
                </button>
              </div>
            </>
          )}

          {tab === 'signup' && (
            <>
              <div className="form-group floating-label attractive-input">
                <input
                  type="text"
                  id="signup-name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="signup-name">Full Name</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <div className="form-group floating-label attractive-input">
                <input
                  type="email"
                  id="signup-email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="signup-email">Email Address</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              {formData.role === 'doctor' && (
                <div className="form-group floating-label attractive-input">
                  <input
                    type="tel"
                    id="signup-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  <label htmlFor="signup-phone">Phone Number</label>
                  <div className="input-icon">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                </div>
              )}
              <div className="form-group floating-label attractive-input">
                <input
                  type="password"
                  id="signup-password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  minLength={8}
                  required
                />
                <label htmlFor="signup-password">Password</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
              <div className="form-group floating-label attractive-input">
                <input
                  type="password"
                  id="signup-confirm-password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  minLength={8}
                  required
                />
                <label htmlFor="signup-confirm-password">Confirm Password</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="form-options attractive-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                    required
                  />
                  <span className="checkmark"></span>
                  I agree to the <a href="#">Terms & Conditions</a>
                </label>
              </div>
            </>
          )}

          {tab === 'forgot' && (
            <>
              <div className="form-group floating-label attractive-input">
                <input
                  type="email"
                  id="forgot-email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="forgot-email">Email Address</label>
                <div className="input-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <div className="info-text attractive-info">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                We'll send a password reset link to your email address.
              </div>
            </>
          )}

          <div className="form-actions attractive-actions">
            {tab !== 'login' && (
              <button type="button" className="cancel-btn attractive-cancel" onClick={onClose}>
                Cancel
              </button>
            )}
            <button
              type="button"
              className="submit-btn primary-btn attractive-btn"
              onClick={handleSubmit}
              disabled={tab === 'signup' && !formData.agreeTerms}
            >
              {tab === 'login' ? 'Sign In' : tab === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </button>
          </div>

          <div className="modal-footer attractive-footer">
            {tab === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button type="button" className="switch-link" onClick={() => switchTab('signup')}>
                  Sign up
                </button>
              </p>
            ) : tab === 'signup' ? (
              <p>
                Already have an account?{' '}
                <button type="button" className="switch-link" onClick={() => switchTab('login')}>
                  Sign in
                </button>
              </p>
            ) : (
              <p>
                Remember your password?{' '}
                <button type="button" className="switch-link" onClick={() => switchTab('login')}>
                  Back to login
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;