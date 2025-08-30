import React, { useState, useEffect } from 'react';
import { Server, Database, Shield, Activity } from 'lucide-react';
import { energyDataService } from '../services/energyDataService';
import { EnergyData, ApiResponse } from '../types/api';

export default function ApiEndpoint() {
  const [recentData, setRecentData] = useState<EnergyData[]>([]);
  const [isListening, setIsListening] = useState(true);

  useEffect(() => {
    // Load recent data
    setRecentData(energyDataService.getAllEnergyData(10));

    // Simulate API endpoint listening
    const interval = setInterval(() => {
      setRecentData(energyDataService.getAllEnergyData(10));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Simulate API endpoint for demonstration
  const handleTestData = async () => {
    const testData: EnergyData = {
      deviceId: 'rpi-demo-001',
      timestamp: new Date().toISOString(),
      voltage: 220 + Math.random() * 10,
      current: 15 + Math.random() * 5,
      activePower: 3300 + Math.random() * 200,
      powerFactor: 0.9 + Math.random() * 0.1,
      consumption: 2800 + Math.random() * 100,
      solarProduction: Math.max(0, 1200 + Math.random() * 400 - 200),
      batteryPercentage: 70 + Math.random() * 20,
      nodeData: [
        {
          nodeId: 'node-1',
          name: 'Living Room',
          voltage: 220 + Math.random() * 5,
          current: 5 + Math.random() * 2,
          power: 1100 + Math.random() * 100,
          consumption: 520 + Math.random() * 50
        },
        {
          nodeId: 'node-2',
          name: 'Kitchen',
          voltage: 221 + Math.random() * 5,
          current: 8 + Math.random() * 3,
          power: 1800 + Math.random() * 200,
          consumption: 845 + Math.random() * 100
        }
      ]
    };

    // This would normally be handled by your backend API
    const response = await energyDataService.processEnergyData(
      testData, 
      'demo-api-key-12345', 
      '192.168.1.100'
    );

    if (response.success) {
      setRecentData(energyDataService.getAllEnergyData(10));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Server className="h-6 w-6 text-green-600 dark:text-green-400" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">API Endpoint Status</h2>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm text-gray-600 dark:text-dark-text-secondary">
            {isListening ? 'Listening' : 'Offline'}
          </span>
        </div>
      </div>

      {/* API Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <div className="flex items-center mb-4">
            <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Endpoint Configuration</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Base URL</label>
              <code className="block mt-1 p-2 bg-gray-100 dark:bg-dark-card rounded text-sm font-mono text-gray-900 dark:text-dark-text-primary">
                https://your-domain.com/api/v1
              </code>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Data Endpoint</label>
              <code className="block mt-1 p-2 bg-gray-100 dark:bg-dark-card rounded text-sm font-mono text-gray-900 dark:text-dark-text-primary">
                POST /energy-data
              </code>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Authentication</label>
              <code className="block mt-1 p-2 bg-gray-100 dark:bg-dark-card rounded text-sm font-mono text-gray-900 dark:text-dark-text-primary">
                Authorization: Bearer YOUR_API_KEY
              </code>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Content Type</label>
              <code className="block mt-1 p-2 bg-gray-100 dark:bg-dark-card rounded text-sm font-mono text-gray-900 dark:text-dark-text-primary">
                application/json
              </code>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <div className="flex items-center mb-4">
            <Activity className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">API Statistics</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{recentData.length}</div>
              <div className="text-sm text-gray-600 dark:text-dark-text-secondary">Recent Requests</div>
            </div>
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">99.9%</div>
              <div className="text-sm text-gray-600 dark:text-dark-text-secondary">Uptime</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">45ms</div>
              <div className="text-sm text-gray-600 dark:text-dark-text-secondary">Avg Response</div>
            </div>
            <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">TLS 1.3</div>
              <div className="text-sm text-gray-600 dark:text-dark-text-secondary">Encryption</div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Button */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Test API Endpoint</h3>
          <button
            onClick={handleTestData}
            className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300"
          >
            Send Test Data
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
          Click the button above to simulate a Raspberry Pi sending energy data to the API endpoint.
        </p>
      </div>

      {/* Recent Data */}
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-dark-border overflow-hidden transition-colors duration-300">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <div className="flex items-center">
            <Database className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Recent Data Received</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-border">
            <thead className="bg-gray-50 dark:bg-dark-card">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Device ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Voltage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Current
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Power
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">
                  Nodes
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-surface divide-y divide-gray-200 dark:divide-dark-border">
              {recentData.map((data, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">
                    {new Date(data.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-dark-text-primary">
                    {data.deviceId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">
                    {data.voltage.toFixed(1)}V
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">
                    {data.current.toFixed(1)}A
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">
                    {data.activePower.toFixed(0)}W
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">
                    {data.nodeData.length} nodes
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {recentData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-dark-text-muted">No data received yet. Send test data to see results.</p>
          </div>
        )}
      </div>
    </div>
  );
}