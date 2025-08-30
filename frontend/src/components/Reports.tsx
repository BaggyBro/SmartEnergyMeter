import React, { useState } from 'react';
import { FileText, Download, Calendar, TrendingUp, AlertCircle, Lightbulb } from 'lucide-react';

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [isGenerating, setIsGenerating] = useState(false);

const generateReport = async () => {
  setIsGenerating(true);
  try {
    const response = await fetch("http://localhost:8000/reports/generate?node_id=1", {
      method: "GET",
    });

    if (!response.ok) throw new Error("Failed to generate report");

    // Get PDF blob
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    // Create a link element & click it programmatically
    const a = document.createElement("a");
    a.href = url;
    a.download = "report_node1.pdf"; // filename from backend can also be used
    document.body.appendChild(a);
    a.click();

    a.remove();
    window.URL.revokeObjectURL(url);

  } catch (error) {
    console.error("Report generation failed:", error);
  } finally {
    setIsGenerating(false);
  }
};


  const mockGPTInsights = {
    summary: "Your energy consumption has increased by 12% compared to last month, primarily due to higher HVAC usage during the recent cold spell. However, your solar production efficiency has improved by 8% with the recent panel cleaning.",
    recommendations: [
      "Consider upgrading to a smart thermostat to optimize HVAC energy usage during peak hours",
      "Schedule regular maintenance for Node 4 (HVAC System) as it's showing 15% higher consumption than normal",
      "Your solar panels are performing excellently - maintain the current cleaning schedule",
      "Battery storage is being utilized efficiently with 92% cycle efficiency"
    ],
    anomalies: [
      "Unusual spike in Kitchen energy usage on Jan 12 between 2-4 AM (possible appliance malfunction)",
      "HVAC system showing irregular power factor readings - recommend professional inspection"
    ]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">Energy Reports</h2>
        <button
          onClick={generateReport}
          disabled={isGenerating}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
        >
          <FileText className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Generate New Report'}
        </button>
      </div>

      {/* Report Configuration */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Report Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Report Period</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-dark-text-muted" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="pl-10 w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Report Type</label>
            <select className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300">
              <option value="comprehensive">Comprehensive Report</option>
              <option value="consumption">Consumption Analysis</option>
              <option value="solar">Solar Performance</option>
              <option value="battery">Battery Analysis</option>
              <option value="efficiency">Efficiency Report</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Export Format</label>
            <div className="flex space-x-2">
              <button className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm text-gray-700 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
                PDF
              </button>
              <button className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm text-gray-700 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
                CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* GPT-Generated Summary */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">AI-Generated Summary</h3>
          <span className="ml-2 px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full">GPT Powered</span>
        </div>
        <div className="prose max-w-none">
          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">{mockGPTInsights.summary}</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <h4 className="text-sm font-medium text-gray-600 dark:text-dark-text-muted mb-2">Total Consumption</h4>
          <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">2,847 kWh</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">↓ 5.2% vs last month</p>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <h4 className="text-sm font-medium text-gray-600 dark:text-dark-text-muted mb-2">Solar Production</h4>
          <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">1,205 kWh</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">↑ 8.1% vs last month</p>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <h4 className="text-sm font-medium text-gray-600 dark:text-dark-text-muted mb-2">Grid Usage</h4>
          <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">1,642 kWh</p>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">↑ 12.3% vs last month</p>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <h4 className="text-sm font-medium text-gray-600 dark:text-dark-text-muted mb-2">Efficiency Score</h4>
          <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">87%</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">↑ 2.1% vs last month</p>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">AI Recommendations</h3>
        </div>
        <div className="space-y-3">
          {mockGPTInsights.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-600 dark:bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-medium">
                {index + 1}
              </div>
              <p className="text-sm text-gray-700 dark:text-dark-text-secondary">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Anomalies Detected */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="flex items-center mb-4">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Anomalies Detected</h3>
        </div>
        <div className="space-y-3">
          {mockGPTInsights.anomalies.map((anomaly, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <AlertCircle className="flex-shrink-0 h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
              <p className="text-sm text-gray-700 dark:text-dark-text-secondary">{anomaly}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Download Options */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Download Report</h3>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <button
            onClick={generateReport}
            className="flex items-center justify-center px-4 py-2 bg-red-600 dark:bg-red-500 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors duration-300"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF Report
          </button>

          <button className="flex items-center justify-center px-4 py-2 bg-green-600 dark:bg-green-500 text-white rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors duration-300">
            <Download className="h-4 w-4 mr-2" />
            Download CSV Data
          </button>
          <button className="flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
            <FileText className="h-4 w-4 mr-2" />
            Email Report
          </button>
        </div>
      </div>
    </div>
  );
}