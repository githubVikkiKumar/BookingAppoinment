import React from 'react';
import AdminLogin from './AdminLogin';
import AdminSignup from './AdminSignup';

interface AdminAuthProps {
  isOpen: boolean;
  mode: 'login' | 'signup';
  onClose: () => void;
  onSubmit?: (data: any) => void;
}

const AdminAuth: React.FC<AdminAuthProps> = ({ isOpen, mode, onClose, onSubmit }) => {
  if (mode === 'login') {
    return (
      <AdminLogin
        isOpen={isOpen}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
  }

  if (mode === 'signup') {
    return (
      <AdminSignup
        isOpen={isOpen}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
  }

  return null;
};

export default AdminAuth;
