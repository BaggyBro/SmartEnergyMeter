import React, { useState } from 'react';
import { Settings, Wifi, Bell, Shield, Wrench, Save } from 'lucide-react';

export default function SettingsPanel() {
  const [settings, setSettings] = useState({
    notifications: {
      lowBattery: true,
      highConsumption: true,
      systemAlerts: true,
      weeklyReports: false
    },
    nodeCalibration: {
      node1: { name: 'Living Room', calibration: 1.0 },
      node2: { name: 'Kitchen', calibration: 0.98 },
      node3: { name: 'Bedroom', calibration: 1.02 },
      node4: { name: 'HVAC System', calibration: 0.95 }
    },
    system: {
      dataRetention: '90days',
      updateFrequency: '5min',
      autoReports: true
    }
  });

  const handleNotificationChange = (key: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value
      }
    }));
  };

  const handleCalibrationChange = (nodeKey: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      nodeCalibration: {
        ...prev.nodeCalibration,
        [nodeKey]: {
          ...prev.nodeCalibration[nodeKey as keyof typeof prev.nodeCalibration],
          calibration: value
        }
      }
    }));
  };

  const saveSettings = () => {
    console.log('Saving settings:', settings);
    // Implementation would save to backend
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">Settings</h2>
        <button
          onClick={saveSettings}
          className="inline-flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300"
        >
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </button>
      </div>

      {/* Notification Settings */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Notification Settings</h3>
        </div>
        
        <div className="space-y-4">
          {Object.entries(settings.notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <div>
                <label className="text-sm font-medium text-gray-900 dark:text-dark-text-primary">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </label>
                <p className="text-sm text-gray-500 dark:text-dark-text-muted">
                  {key === 'lowBattery' && 'Get notified when battery level drops below 20%'}
                  {key === 'highConsumption' && 'Alert when energy consumption exceeds normal levels'}
                  {key === 'systemAlerts' && 'Receive notifications for system issues and maintenance'}
                  {key === 'weeklyReports' && 'Automatically generated weekly energy reports'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => handleNotificationChange(key, e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 dark:bg-dark-card peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 dark:after:border-dark-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 dark:peer-checked:bg-blue-500"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Node Calibration */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <Wrench className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Node Calibration</h3>
        </div>
        
        <div className="space-y-4">
          {Object.entries(settings.nodeCalibration).map(([nodeKey, nodeData]) => (
            <div key={nodeKey} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-card rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-dark-text-primary">{nodeData.name}</h4>
                <p className="text-sm text-gray-500 dark:text-dark-text-muted">Calibration factor: {nodeData.calibration}</p>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="range"
                  min="0.8"
                  max="1.2"
                  step="0.01"
                  value={nodeData.calibration}
                  onChange={(e) => handleCalibrationChange(nodeKey, parseFloat(e.target.value))}
                  className="w-24 h-2 bg-gray-200 dark:bg-dark-border rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-mono text-gray-600 dark:text-dark-text-secondary w-12 text-right">
                  {nodeData.calibration.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <strong>Note:</strong> Calibration factors help adjust sensor readings for accuracy. 
            Values below 1.0 decrease readings, above 1.0 increase them. Only adjust after consulting with a technician.
          </p>
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <Settings className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">System Settings</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Data Retention</label>
            <select 
              value={settings.system.dataRetention}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                system: { ...prev.system, dataRetention: e.target.value }
              }))}
              className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
            >
              <option value="30days">30 Days</option>
              <option value="90days">90 Days</option>
              <option value="1year">1 Year</option>
              <option value="unlimited">Unlimited</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Update Frequency</label>
            <select 
              value={settings.system.updateFrequency}
              onChange={(e) => setSettings(prev => ({
                ...prev,
                system: { ...prev.system, updateFrequency: e.target.value }
              }))}
              className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
            >
              <option value="1min">1 Minute</option>
              <option value="5min">5 Minutes</option>
              <option value="15min">15 Minutes</option>
              <option value="30min">30 Minutes</option>
            </select>
          </div>

          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.system.autoReports}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  system: { ...prev.system, autoReports: e.target.checked }
                }))}
                className="form-checkbox h-4 w-4 text-blue-600 rounded"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-dark-text-secondary">Auto Generate Reports</span>
            </label>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <Shield className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Security Settings</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <div>
              <h4 className="font-medium text-green-900 dark:text-green-300">HTTPS Encryption</h4>
              <p className="text-sm text-green-700 dark:text-green-400">All data transmissions are encrypted</p>
            </div>
            <div className="text-green-600 dark:text-green-400">
              <Shield className="h-6 w-6" />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-300">OAuth2 Authentication</h4>
              <p className="text-sm text-blue-700 dark:text-blue-400">Secure login with industry standards</p>
            </div>
            <div className="text-blue-600 dark:text-blue-400">
              <Wifi className="h-6 w-6" />
            </div>
          </div>

          <button className="w-full md:w-auto px-4 py-2 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
}