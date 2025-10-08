import React, { useState } from 'react';

// Types

interface SettingsData {
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    appointmentReminders: boolean;
    prescriptionUpdates: boolean;
    paymentNotifications: boolean;
    doctorUpdates: boolean;
  };
  privacy: {
    dataSharing: boolean;
    analytics: boolean;
    marketingCommunications: boolean;
    profileVisibility: boolean;
    medicalDataSharing: boolean;
  };
  security: {
    twoFactorAuth: boolean;
    loginNotifications: boolean;
    sessionTimeout: number;
  };
}

interface SettingsProps {
  onUpdateSettings?: (settings: SettingsData) => void;
}

const Settings: React.FC<SettingsProps> = ({ onUpdateSettings }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [settings, setSettings] = useState<SettingsData>({
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      appointmentReminders: true,
      prescriptionUpdates: true,
      paymentNotifications: true,
      doctorUpdates: true
    },
    privacy: {
      dataSharing: false,
      analytics: true,
      marketingCommunications: false,
      profileVisibility: true,
      medicalDataSharing: false
    },
    security: {
      twoFactorAuth: false,
      loginNotifications: true,
      sessionTimeout: 30
    }
  });

  const handleToggleChange = (section: keyof SettingsData, field: string) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: !(prev[section] as any)[field]
      }
    }));
  };

  const handleSelectChange = (section: keyof SettingsData, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      } as any
    }));
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('http://localhost:5000/api/auth/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Settings updated successfully:', result);
        
        setMessage({ type: 'success', text: 'Settings saved successfully!' });
        if (onUpdateSettings) {
          onUpdateSettings(settings);
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to save settings' });
    } finally {
      setIsLoading(false);
    }
  };


  const ToggleSwitch: React.FC<{ 
    enabled: boolean; 
    onChange: () => void; 
    disabled?: boolean 
  }> = ({ enabled, onChange, disabled = false }) => (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        enabled ? 'bg-blue-600' : 'bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">Manage your account preferences and security settings</p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="space-y-8">
          {/* Notification Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
              <p className="text-sm text-gray-600 mt-1">Manage how you receive notifications</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Email Notifications</h3>
                  <p className="text-sm text-gray-500">Receive notifications via email</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.emailNotifications}
                  onChange={() => handleToggleChange('notifications', 'emailNotifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">SMS Notifications</h3>
                  <p className="text-sm text-gray-500">Receive notifications via SMS</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.smsNotifications}
                  onChange={() => handleToggleChange('notifications', 'smsNotifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Appointment Reminders</h3>
                  <p className="text-sm text-gray-500">Get reminded about upcoming appointments</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.appointmentReminders}
                  onChange={() => handleToggleChange('notifications', 'appointmentReminders')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Prescription Updates</h3>
                  <p className="text-sm text-gray-500">Get notified about new prescriptions</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.prescriptionUpdates}
                  onChange={() => handleToggleChange('notifications', 'prescriptionUpdates')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Payment Notifications</h3>
                  <p className="text-sm text-gray-500">Get notified about payment status</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.paymentNotifications}
                  onChange={() => handleToggleChange('notifications', 'paymentNotifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Doctor Updates</h3>
                  <p className="text-sm text-gray-500">Get notified about doctor availability</p>
                </div>
                <ToggleSwitch
                  enabled={settings.notifications.doctorUpdates}
                  onChange={() => handleToggleChange('notifications', 'doctorUpdates')}
                />
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Privacy Settings</h2>
              <p className="text-sm text-gray-600 mt-1">Control your data and privacy preferences</p>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Data Sharing</h3>
                  <p className="text-sm text-gray-500">Allow anonymized data sharing for research</p>
                </div>
                <ToggleSwitch
                  enabled={settings.privacy.dataSharing}
                  onChange={() => handleToggleChange('privacy', 'dataSharing')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Analytics</h3>
                  <p className="text-sm text-gray-500">Help improve our services with usage analytics</p>
                </div>
                <ToggleSwitch
                  enabled={settings.privacy.analytics}
                  onChange={() => handleToggleChange('privacy', 'analytics')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Marketing Communications</h3>
                  <p className="text-sm text-gray-500">Receive promotional emails and offers</p>
                </div>
                <ToggleSwitch
                  enabled={settings.privacy.marketingCommunications}
                  onChange={() => handleToggleChange('privacy', 'marketingCommunications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Profile Visibility</h3>
                  <p className="text-sm text-gray-500">Allow doctors to see your basic profile information</p>
                </div>
                <ToggleSwitch
                  enabled={settings.privacy.profileVisibility}
                  onChange={() => handleToggleChange('privacy', 'profileVisibility')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Medical Data Sharing</h3>
                  <p className="text-sm text-gray-500">Share medical history with healthcare providers</p>
                </div>
                <ToggleSwitch
                  enabled={settings.privacy.medicalDataSharing}
                  onChange={() => handleToggleChange('privacy', 'medicalDataSharing')}
                />
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Security</h2>
              <p className="text-sm text-gray-600 mt-1">Manage your account security</p>
            </div>
            <div className="p-6 space-y-6">

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                </div>
                <ToggleSwitch
                  enabled={settings.security.twoFactorAuth}
                  onChange={() => handleToggleChange('security', 'twoFactorAuth')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Login Notifications</h3>
                  <p className="text-sm text-gray-500">Get notified when someone logs into your account</p>
                </div>
                <ToggleSwitch
                  enabled={settings.security.loginNotifications}
                  onChange={() => handleToggleChange('security', 'loginNotifications')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Session Timeout</h3>
                  <p className="text-sm text-gray-500">Auto-logout after inactivity (minutes)</p>
                </div>
                <select
                  value={settings.security.sessionTimeout}
                  onChange={(e) => handleSelectChange('security', 'sessionTimeout', parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>

              {/* Active Sessions */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Active Sessions</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Chrome on Windows</p>
                        <p className="text-xs text-gray-500">{new Date().toLocaleDateString('en-IN')}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSaveSettings}
            disabled={isLoading}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading && (
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {isLoading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;