import React, { useState, useEffect } from 'react';
import { Bell, Shield, Eye, Save, LogOut, Smartphone, Monitor, X } from 'lucide-react';

interface DoctorSettingsProps {
  onClose: () => void;
}

interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  appointmentReminders: boolean;
  prescriptionUpdates: boolean;
  paymentNotifications: boolean;
  doctorUpdates: boolean;
}

interface PrivacySettings {
  dataSharing: boolean;
  analytics: boolean;
  marketingCommunications: boolean;
  profileVisibility: boolean;
  medicalDataSharing: boolean;
}

interface SecuritySettings {
  twoFactorAuth: boolean;
  loginNotifications: boolean;
  sessionTimeout: number;
}

interface Session {
  id: number;
  device: string;
  date: string;
  status: string;
}

const DoctorSettings: React.FC<DoctorSettingsProps> = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    prescriptionUpdates: true,
    paymentNotifications: true,
    doctorUpdates: true
  });

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    dataSharing: false,
    analytics: true,
    marketingCommunications: false,
    profileVisibility: true,
    medicalDataSharing: false
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: false,
    loginNotifications: true,
    sessionTimeout: 30
  });

  // Active Sessions
  const [activeSessions, setActiveSessions] = useState<Session[]>([
    {
      id: 1,
      device: 'Chrome on Windows',
      date: '16/3/2025',
      status: 'Active'
    }
  ]);

  // Simple Toggle Switch Component
  const ToggleSwitch: React.FC<{ 
    enabled: boolean; 
    onChange: () => void; 
    disabled?: boolean 
  }> = ({ enabled, onChange, disabled = false }) => {
    console.log('ToggleSwitch rendering - enabled:', enabled, 'disabled:', disabled);

    const handleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('🔥 TOGGLE CLICKED! Current state:', enabled);
      if (!disabled) {
        console.log('✅ Calling onChange function');
        onChange();
      } else {
        console.log('❌ Toggle is disabled, not calling onChange');
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('🖱️ Mouse down on toggle');
    };

    return (
      <div 
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200 cursor-pointer select-none ${
          enabled ? 'bg-blue-600' : 'bg-gray-200'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80 active:scale-95'}`}
        style={{ 
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none'
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick(e as any);
          }
        }}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 shadow-sm pointer-events-none ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </div>
    );
  };

  // Notification Toggle Handler
  const handleNotificationToggle = (setting: keyof NotificationSettings) => {
    console.log('=== NOTIFICATION TOGGLE HANDLER CALLED ===');
    console.log('Setting:', setting);
    console.log('Current value:', notificationSettings[setting]);
    
    setNotificationSettings(prev => {
      const newValue = !prev[setting];
      console.log('Changing from', prev[setting], 'to', newValue);
      return {
        ...prev,
        [setting]: newValue
      };
    });
    
    setHasUnsavedChanges(true);
    console.log('=== NOTIFICATION TOGGLE HANDLER COMPLETED ===');
  };

  // Privacy Toggle Handler
  const handlePrivacyToggle = (setting: keyof PrivacySettings) => {
    console.log('=== PRIVACY TOGGLE HANDLER CALLED ===');
    console.log('Setting:', setting);
    console.log('Current value:', privacySettings[setting]);
    
    setPrivacySettings(prev => {
      const newValue = !prev[setting];
      console.log('Changing from', prev[setting], 'to', newValue);
      return {
        ...prev,
        [setting]: newValue
      };
    });
    
    setHasUnsavedChanges(true);
    console.log('=== PRIVACY TOGGLE HANDLER COMPLETED ===');
  };

  // Security Toggle Handler
  const handleSecurityToggle = (setting: keyof SecuritySettings) => {
    if (setting === 'sessionTimeout') return; // Don't toggle timeout, it's a number
    
    console.log('=== SECURITY TOGGLE HANDLER CALLED ===');
    console.log('Setting:', setting);
    console.log('Current value:', securitySettings[setting]);
    
    setSecuritySettings(prev => {
      const newValue = !prev[setting];
      console.log('Changing from', prev[setting], 'to', newValue);
      return {
        ...prev,
        [setting]: newValue
      };
    });
    
    setHasUnsavedChanges(true);
    console.log('=== SECURITY TOGGLE HANDLER COMPLETED ===');
  };

  // Session Timeout Handler
  const handleSessionTimeoutChange = (timeout: number) => {
    setSecuritySettings(prev => ({
      ...prev,
      sessionTimeout: timeout
    }));
    setHasUnsavedChanges(true);
  };

  // Session Logout Handler
  const handleLogoutSession = (sessionId: number) => {
    setActiveSessions(prev => prev.filter(session => session.id !== sessionId));
    setHasUnsavedChanges(true);
  };

  // Save Settings Handler
  const handleSaveSettings = async () => {
    setLoading(true);
    setMessage(null);

    try {
      // Try to get token from different sources
      let token = localStorage.getItem('token');
      if (!token) {
        token = localStorage.getItem('doctorToken');
      }
      if (!token) {
        // Try to get from doctorData
        const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
        token = doctorData.token;
      }

      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const settingsData = {
        notifications: notificationSettings,
        privacy: privacySettings,
        security: securitySettings
      };

      console.log('Saving settings:', settingsData);
      console.log('Using token:', token ? 'Token found' : 'No token');

      const response = await fetch('http://localhost:5000/api/doctors/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settingsData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Settings saved successfully:', result);

      // Save to localStorage as backup
      localStorage.setItem('doctorSettings', JSON.stringify(settingsData));
      
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setHasUnsavedChanges(false);
      
      // Dispatch custom event to notify dashboard of settings change
      const settingsChangeEvent = new CustomEvent('doctorSettingsChanged', {
        detail: { settings: settingsData }
      });
      window.dispatchEvent(settingsChangeEvent);
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: `Failed to save settings: ${error instanceof Error ? error.message : 'Unknown error'}` });
    } finally {
      setLoading(false);
    }
  };

  // Load Settings on Mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        // Try to get token from different sources
        let token = localStorage.getItem('token');
        if (!token) {
          token = localStorage.getItem('doctorToken');
        }
        if (!token) {
          const doctorData = JSON.parse(localStorage.getItem('doctorData') || '{}');
          token = doctorData.token;
        }
        
        if (token) {
          // Try to load from server first
          try {
            const response = await fetch('http://localhost:5000/api/doctors/settings', {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });

            if (response.ok) {
              const data = await response.json();
              if (data.settings) {
                console.log('Loaded settings from server:', data.settings);
                if (data.settings.notifications) setNotificationSettings(data.settings.notifications);
                if (data.settings.privacy) setPrivacySettings(data.settings.privacy);
                if (data.settings.security) setSecuritySettings(data.settings.security);
                return;
              }
            } else {
              console.log('Server response not ok:', response.status, response.statusText);
            }
          } catch (serverError) {
            console.log('Server load failed, trying localStorage:', serverError);
          }
        } else {
          console.log('No token found, loading from localStorage');
        }

        // Fallback to localStorage
        const savedSettings = localStorage.getItem('doctorSettings');
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          console.log('Loaded settings from localStorage:', settings);
          if (settings.notifications) setNotificationSettings(settings.notifications);
          if (settings.privacy) setPrivacySettings(settings.privacy);
          if (settings.security) setSecuritySettings(settings.security);
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };

    loadSettings();
  }, []);

  const notificationOptions = [
    { key: 'emailNotifications' as keyof NotificationSettings, label: 'Email Notifications', desc: 'Receive notifications via email' },
    { key: 'smsNotifications' as keyof NotificationSettings, label: 'SMS Notifications', desc: 'Receive notifications via SMS' },
    { key: 'appointmentReminders' as keyof NotificationSettings, label: 'Appointment Reminders', desc: 'Get reminded about upcoming appointments' },
    { key: 'prescriptionUpdates' as keyof NotificationSettings, label: 'Prescription Updates', desc: 'Get notified about new prescriptions' },
    { key: 'paymentNotifications' as keyof NotificationSettings, label: 'Payment Notifications', desc: 'Get notified about payment status' },
    { key: 'doctorUpdates' as keyof NotificationSettings, label: 'Doctor Updates', desc: 'Get notified about doctor availability' }
  ];

  const privacyOptions = [
    { key: 'dataSharing' as keyof PrivacySettings, label: 'Data Sharing', desc: 'Allow anonymized data sharing for research' },
    { key: 'analytics' as keyof PrivacySettings, label: 'Analytics', desc: 'Help improve our services with usage analytics' },
    { key: 'marketingCommunications' as keyof PrivacySettings, label: 'Marketing Communications', desc: 'Receive promotional emails and offers' },
    { key: 'profileVisibility' as keyof PrivacySettings, label: 'Profile Visibility', desc: 'Allow doctors to see your basic profile information' },
    { key: 'medicalDataSharing' as keyof PrivacySettings, label: 'Medical Data Sharing', desc: 'Share medical history with healthcare providers' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Settings</h2>
              <p className="text-blue-100 mt-1">Manage your account preferences and security settings</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {message && (
            <div className={`mb-4 p-4 rounded-lg ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* Test Button */}
          <div className="mb-4 p-4 bg-yellow-100 rounded-lg">
            <h3 className="font-bold text-yellow-800 mb-2">Debug Test</h3>
            <div className="space-y-3">
              <button 
                onClick={() => {
                  console.log('TEST BUTTON CLICKED!');
                  console.log('Current notification settings:', notificationSettings);
                  handleNotificationToggle('emailNotifications');
                }}
                className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
              >
                Test Toggle Email Notifications
              </button>
              <p className="text-sm text-yellow-700">
                Current Email Notifications: {notificationSettings.emailNotifications ? 'ON' : 'OFF'}
              </p>
              
              {/* Test Toggle Switch */}
              <div className="flex items-center space-x-3">
                <span className="text-sm text-yellow-700">Test Toggle Switch:</span>
                <ToggleSwitch
                  enabled={notificationSettings.emailNotifications}
                  onChange={() => {
                    console.log('🎯 TEST TOGGLE SWITCH CLICKED!');
                    handleNotificationToggle('emailNotifications');
                  }}
                />
                <span className="text-xs text-yellow-600">
                  {notificationSettings.emailNotifications ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Bell className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
            </div>
            <p className="text-gray-600 mb-6">Manage how you receive notifications</p>
            
            <div className="space-y-4">
              {notificationOptions.map((setting) => (
                <div key={setting.key} className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{setting.label}</p>
                    <p className="text-sm text-gray-500">{setting.desc}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div 
                      onClick={() => {
                        console.log('🖱️ Clicked on toggle container for:', setting.key);
                        handleNotificationToggle(setting.key);
                      }}
                      className="cursor-pointer"
                    >
                      <ToggleSwitch
                        enabled={notificationSettings[setting.key]}
                        onChange={() => {
                          console.log('🔄 ToggleSwitch onChange called for:', setting.key);
                          handleNotificationToggle(setting.key);
                        }}
                      />
                    </div>
                    <div className={`text-xs min-w-[30px] ${
                      notificationSettings[setting.key] 
                        ? 'text-blue-600 font-semibold' 
                        : 'text-gray-500'
                    }`}>
                      {notificationSettings[setting.key] ? 'ON' : 'OFF'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Eye className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Privacy Settings</h3>
            </div>
            <p className="text-gray-600 mb-6">Control your data and privacy preferences</p>
            
            <div className="space-y-4">
              {privacyOptions.map((setting) => (
                <div key={setting.key} className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{setting.label}</p>
                    <p className="text-sm text-gray-500">{setting.desc}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div 
                      onClick={() => {
                        console.log('🖱️ Clicked on privacy toggle container for:', setting.key);
                        handlePrivacyToggle(setting.key);
                      }}
                      className="cursor-pointer"
                    >
                      <ToggleSwitch
                        enabled={privacySettings[setting.key]}
                        onChange={() => {
                          console.log('🔄 Privacy ToggleSwitch onChange called for:', setting.key);
                          handlePrivacyToggle(setting.key);
                        }}
                      />
                    </div>
                    <div className={`text-xs min-w-[30px] ${
                      privacySettings[setting.key] 
                        ? 'text-blue-600 font-semibold' 
                        : 'text-gray-500'
                    }`}>
                      {privacySettings[setting.key] ? 'ON' : 'OFF'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Settings */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Shield className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Security</h3>
            </div>
            <p className="text-gray-600 mb-6">Manage your account security</p>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                  <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                </div>
                <div className="flex items-center space-x-3">
                  <div 
                    onClick={() => {
                      console.log('🖱️ Clicked on security toggle container for: twoFactorAuth');
                      handleSecurityToggle('twoFactorAuth');
                    }}
                    className="cursor-pointer"
                  >
                    <ToggleSwitch
                      enabled={securitySettings.twoFactorAuth}
                      onChange={() => {
                        console.log('🔄 Security ToggleSwitch onChange called for: twoFactorAuth');
                        handleSecurityToggle('twoFactorAuth');
                      }}
                    />
                  </div>
                  <div className={`text-xs min-w-[30px] ${
                    securitySettings.twoFactorAuth 
                      ? 'text-blue-600 font-semibold' 
                      : 'text-gray-500'
                  }`}>
                    {securitySettings.twoFactorAuth ? 'ON' : 'OFF'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="font-medium text-gray-900">Login Notifications</p>
                  <p className="text-sm text-gray-500">Get notified when someone logs into your account</p>
                </div>
                <div className="flex items-center space-x-3">
                  <div 
                    onClick={() => {
                      console.log('🖱️ Clicked on security toggle container for: loginNotifications');
                      handleSecurityToggle('loginNotifications');
                    }}
                    className="cursor-pointer"
                  >
                    <ToggleSwitch
                      enabled={securitySettings.loginNotifications}
                      onChange={() => {
                        console.log('🔄 Security ToggleSwitch onChange called for: loginNotifications');
                        handleSecurityToggle('loginNotifications');
                      }}
                    />
                  </div>
                  <div className={`text-xs min-w-[30px] ${
                    securitySettings.loginNotifications 
                      ? 'text-blue-600 font-semibold' 
                      : 'text-gray-500'
                  }`}>
                    {securitySettings.loginNotifications ? 'ON' : 'OFF'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="font-medium text-gray-900">Session Timeout</p>
                  <p className="text-sm text-gray-500">Auto logout after inactivity (minutes)</p>
                </div>
                <select
                  value={securitySettings.sessionTimeout}
                  onChange={(e) => handleSessionTimeoutChange(Number(e.target.value))}
                  className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={120}>120 minutes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Sessions */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Monitor className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Active Sessions</h3>
            </div>
            <p className="text-gray-600 mb-6">Manage your active login sessions</p>
            
            <div className="space-y-3">
              {activeSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-900">{session.device}</p>
                      <p className="text-sm text-gray-500">{session.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-green-600 font-medium">{session.status}</span>
                    <button
                      onClick={() => handleLogoutSession(session.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {hasUnsavedChanges && (
              <span className="text-orange-600 font-medium">You have unsaved changes</span>
            )}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={loading || !hasUnsavedChanges}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorSettings;
