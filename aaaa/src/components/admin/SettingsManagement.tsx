import React, { useState } from 'react';
import { Save, Upload, Bell, Mail, MessageSquare, Globe, Shield, CreditCard, Calendar, Megaphone } from 'lucide-react';

const SettingsManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    // General Settings
    platformName: 'MedApp Pro',
    platformLogo: '',
    contactEmail: 'admin@medapp.com',
    contactPhone: '+1 (555) 123-4567',
    address: '123 Medical Center, Health City, HC 12345',
    timezone: 'UTC-5',
    currency: 'USD',
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    whatsappNotifications: true,
    pushNotifications: true,
    
    // Appearance Settings
    theme: 'light',
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    
    // Security Settings
    twoFactorAuth: true,
    sessionTimeout: 30,
    passwordPolicy: 'strong',
    
    // Billing Settings
    commissionRate: 10,
    paymentGateway: 'stripe',
    taxRate: 8.5,
    
    // Holiday Settings
    holidays: [
      { date: '2025-01-01', name: 'New Year\'s Day', type: 'public' },
      { date: '2025-12-25', name: 'Christmas Day', type: 'public' },
    ],
    
    // Announcements
    announcements: [
      { id: 1, title: 'System Maintenance', message: 'Scheduled maintenance on Sunday 2 AM - 4 AM', type: 'info', active: true },
      { id: 2, title: 'New Feature Release', message: 'Video consultation feature is now available', type: 'success', active: true },
    ]
  });

  const [newHoliday, setNewHoliday] = useState({ date: '', name: '', type: 'public' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', message: '', type: 'info' });

  const handleSaveSettings = () => {
    alert('Settings saved successfully!');
    // Here you would typically make an API call to save settings
  };

  const handleAddHoliday = () => {
    if (newHoliday.date && newHoliday.name) {
      setSettings(prev => ({
        ...prev,
        holidays: [...prev.holidays, { ...newHoliday, id: Date.now() }]
      }));
      setNewHoliday({ date: '', name: '', type: 'public' });
    }
  };

  const handleAddAnnouncement = () => {
    if (newAnnouncement.title && newAnnouncement.message) {
      setSettings(prev => ({
        ...prev,
        announcements: [...prev.announcements, { ...newAnnouncement, id: Date.now(), active: true }]
      }));
      setNewAnnouncement({ title: '', message: '', type: 'info' });
    }
  };

  const handleRemoveHoliday = (id: number) => {
    setSettings(prev => ({
      ...prev,
      holidays: prev.holidays.filter(h => h.id !== id)
    }));
  };

  const handleRemoveAnnouncement = (id: number) => {
    setSettings(prev => ({
      ...prev,
      announcements: prev.announcements.filter(a => a.id !== id)
    }));
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Shield },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'holidays', label: 'Holidays', icon: Calendar },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Settings Management</h2>
          <p className="text-gray-600">Configure platform settings and preferences</p>
        </div>
        <button
          onClick={handleSaveSettings}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </button>
      </div>

      {/* Settings Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
                  <input
                    type="text"
                    value={settings.platformName}
                    onChange={(e) => setSettings(prev => ({ ...prev, platformName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => setSettings(prev => ({ ...prev, contactEmail: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
                  <input
                    type="tel"
                    value={settings.contactPhone}
                    onChange={(e) => setSettings(prev => ({ ...prev, contactPhone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                  <select
                    value={settings.timezone}
                    onChange={(e) => setSettings(prev => ({ ...prev, timezone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="UTC-5">UTC-5 (EST)</option>
                    <option value="UTC-8">UTC-8 (PST)</option>
                    <option value="UTC+0">UTC+0 (GMT)</option>
                    <option value="UTC+5:30">UTC+5:30 (IST)</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={settings.address}
                    onChange={(e) => setSettings(prev => ({ ...prev, address: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
              <div className="space-y-4">
                {[
                  { key: 'emailNotifications', label: 'Email Notifications', icon: Mail },
                  { key: 'smsNotifications', label: 'SMS Notifications', icon: MessageSquare },
                  { key: 'whatsappNotifications', label: 'WhatsApp Notifications', icon: MessageSquare },
                  { key: 'pushNotifications', label: 'Push Notifications', icon: Bell },
                ].map((notification) => {
                  const Icon = notification.icon;
                  return (
                    <div key={notification.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <Icon className="w-5 h-5 text-gray-400 mr-3" />
                        <span className="text-sm font-medium text-gray-900">{notification.label}</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings[notification.key as keyof typeof settings] as boolean}
                          onChange={(e) => setSettings(prev => ({ ...prev, [notification.key]: e.target.checked }))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Holiday Management */}
          {activeTab === 'holidays' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Holiday Management</h3>
              
              {/* Add New Holiday */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-md font-medium text-gray-900 mb-4">Add New Holiday</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="date"
                    value={newHoliday.date}
                    onChange={(e) => setNewHoliday(prev => ({ ...prev, date: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Select Date"
                  />
                  <input
                    type="text"
                    value={newHoliday.name}
                    onChange={(e) => setNewHoliday(prev => ({ ...prev, name: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Holiday Name"
                  />
                  <select
                    value={newHoliday.type}
                    onChange={(e) => setNewHoliday(prev => ({ ...prev, type: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="public">Public Holiday</option>
                    <option value="national">National Holiday</option>
                    <option value="religious">Religious Holiday</option>
                  </select>
                </div>
                <button
                  onClick={handleAddHoliday}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Holiday
                </button>
              </div>

              {/* Holidays List */}
              <div className="space-y-2">
                {settings.holidays.map((holiday) => (
                  <div key={holiday.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                    <div>
                      <span className="font-medium text-gray-900">{holiday.name}</span>
                      <span className="ml-2 text-sm text-gray-500">{holiday.date}</span>
                      <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">{holiday.type}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveHoliday(holiday.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Announcements Management */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Announcements Management</h3>
              
              {/* Add New Announcement */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-md font-medium text-gray-900 mb-4">Add New Announcement</h4>
                <div className="space-y-4">
                  <input
                    type="text"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Announcement Title"
                  />
                  <textarea
                    value={newAnnouncement.message}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, message: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Announcement Message"
                  />
                  <select
                    value={newAnnouncement.type}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, type: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                    <option value="error">Error</option>
                  </select>
                </div>
                <button
                  onClick={handleAddAnnouncement}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Announcement
                </button>
              </div>

              {/* Announcements List */}
              <div className="space-y-2">
                {settings.announcements.map((announcement) => (
                  <div key={announcement.id} className="p-3 bg-white border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-gray-900">{announcement.title}</span>
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          announcement.type === 'info' ? 'bg-blue-100 text-blue-800' :
                          announcement.type === 'success' ? 'bg-green-100 text-green-800' :
                          announcement.type === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {announcement.type}
                        </span>
                        {announcement.active && (
                          <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Active</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveAnnouncement(announcement.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{announcement.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Other tabs would be implemented similarly */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Appearance Settings</h3>
              <p className="text-gray-600">Appearance settings will be implemented here.</p>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
              <p className="text-gray-600">Security settings will be implemented here.</p>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Billing Settings</h3>
              <p className="text-gray-600">Billing settings will be implemented here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsManagement;
