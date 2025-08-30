import React, { useState, useEffect } from 'react';
import { Users, Settings, Bell, LogOut, Menu, X } from 'lucide-react';
import { useTheme } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import Dashboard from './components/Dashboard';
import History from './components/History';
import Reports from './components/Reports';
import SettingsPanel from './components/SettingsPanel';
import Chatbot from './components/Chatbot';
import AuthForm from './components/AuthForm';
import NodeManagement from './components/ApiKeyManagement';
import ApiEndpoint from './components/ApiEndpoint';

function App() {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'warning', message: 'High energy consumption detected on Node 3', time: '2 min ago' },
    { id: 2, type: 'info', message: 'Battery charging complete', time: '15 min ago' }
  ]);

  useEffect(() => {
    // Check for existing auth token
    const token = localStorage.getItem('authToken');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (credentials: { email: string; password: string }) => {
    // Simulate OAuth2 login
    if (credentials.email && credentials.password) {
      localStorage.setItem('authToken', 'mock-jwt-token');
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };

  if (!isAuthenticated) {
    return <AuthForm onLogin={handleLogin} />;
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Users },
    { id: 'history', label: 'History', icon: Users },
    { id: 'reports', label: 'Reports', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'nodes', label: 'Node Management', icon: Settings },
    { id: 'api-endpoint', label: 'API Status', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      {/* Navigation Header */}
      <header className="bg-white dark:bg-dark-surface shadow-sm border-b border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text-primary transition-colors duration-300">Smart Energy Management</h1>
              </div>
              
              {/* Desktop Navigation */}
              <nav className="hidden md:ml-8 md:flex md:space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-500 dark:text-dark-text-secondary hover:text-gray-700 dark:hover:text-dark-text-primary hover:bg-gray-100 dark:hover:bg-dark-card'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button className="p-2 text-gray-400 dark:text-dark-text-muted hover:text-gray-500 dark:hover:text-dark-text-secondary transition-colors">
                  <Bell className="h-6 w-6" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 dark:text-dark-text-muted hover:text-gray-500 dark:hover:text-dark-text-secondary transition-colors"
              >
                <LogOut className="h-6 w-6" />
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-400 dark:text-dark-text-muted hover:text-gray-500 dark:hover:text-dark-text-secondary"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white dark:bg-dark-surface border-t border-gray-200 dark:border-dark-border transition-colors duration-300">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'text-gray-500 dark:text-dark-text-secondary hover:text-gray-700 dark:hover:text-dark-text-primary hover:bg-gray-100 dark:hover:bg-dark-card'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === 'history' && <History />}
        {activeTab === 'reports' && <Reports />}
        {activeTab === 'settings' && <SettingsPanel />}
        {activeTab === 'nodes' && <NodeManagement />}
        {activeTab === 'api-endpoint' && <ApiEndpoint />}
      </main>

      {/* Chatbot */}
      <Chatbot />
    </div>
  );
}

export default App;