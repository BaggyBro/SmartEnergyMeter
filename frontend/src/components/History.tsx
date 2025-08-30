

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Download, Calendar } from 'lucide-react';

type Reading = {
  time: string;
  field: string;
  value: number;
  node_id?: number;
  node_name?: string;
};

export default function History() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDateRange, setSelectedDateRange] = useState('7days');
  const [selectedNode, setSelectedNode] = useState('all');
  const [readings, setReadings] = useState<Reading[]>([]);
  const [nodes, setNodes] = useState<any[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const nodesRes = await axios.get('/nodes');
        if (Array.isArray(nodesRes.data)) {
          setNodes(nodesRes.data);
          // For each node, fetch its readings
          const allReadings: Reading[] = [];
          for (const node of nodesRes.data) {
            const readingsRes = await axios.get(`/readings?node_id=${node.node_id}`);
            if (Array.isArray(readingsRes.data)) {
              readingsRes.data.forEach((r: any) => {
                allReadings.push({ ...r, node_id: node.node_id, node_name: node.name });
              });
            }
          }
          setReadings(allReadings);
        } else {
          setNodes([]);
          setReadings([]);
          console.error('API /nodes did not return an array:', nodesRes.data);
        }
      } catch (err) {
        setNodes([]);
        setReadings([]);
        console.error('Error fetching nodes/readings:', err);
      }
    };
    fetchAll();
  }, []);

  const filteredData = readings.filter(item => {
    const matchesSearch = (item.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.time.includes(searchTerm) ||
                         (item.node_name?.toLowerCase().includes(searchTerm.toLowerCase())));
    return matchesSearch;
  });

  const exportData = (format: 'csv' | 'pdf') => {
    console.log(`Exporting data as ${format.toUpperCase()}`);
    // Implementation would handle actual export
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">Energy History</h2>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => exportData('csv')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-dark-border rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-dark-text-secondary bg-white dark:bg-dark-surface hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
          <button
            onClick={() => exportData('pdf')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-dark-border rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-dark-text-secondary bg-white dark:bg-dark-surface hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300"
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-dark-text-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by node or time..."
                className="pl-10 w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary placeholder-gray-500 dark:placeholder-dark-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Date Range</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-dark-text-muted" />
              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="pl-10 w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              >
                <option value="24hours">Last 24 Hours</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Node</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-dark-text-muted" />
              <select
                value={selectedNode}
                onChange={(e) => setSelectedNode(e.target.value)}
                className="pl-10 w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              >
                <option value="all">All Nodes</option>
                <option value="Living Room">Living Room</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Bedroom">Bedroom</option>
                <option value="HVAC System">HVAC System</option>
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button className="w-full bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300">
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Data Table - show all nodes and their readings */}
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-dark-border overflow-hidden transition-colors duration-300">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-border">
            <thead className="bg-gray-50 dark:bg-dark-card">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Node</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Field</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Value</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-surface divide-y divide-gray-200 dark:divide-dark-border">
              {filteredData.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-dark-text-primary">{item.node_name ?? item.node_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">{item.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-dark-text-primary">{item.field}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-dark-text-primary">{item.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-dark-text-muted">No data found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Removed summary statistics boxes */}
    </div>
  );
}