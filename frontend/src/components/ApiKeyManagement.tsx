import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Plus, Trash2 } from 'lucide-react';

export default function NodeManagement() {
  const [nodes, setNodes] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newNode, setNewNode] = useState({ name: '', location: '', description: '' });

  useEffect(() => {
    fetchNodes();
  }, []);

  const fetchNodes = async () => {
    try {
      const res = await axios.get('/nodes');
      if (Array.isArray(res.data)) {
        setNodes(res.data);
      } else {
        setNodes([]);
        console.error('API /nodes did not return an array:', res.data);
      }
    } catch (err) {
      setNodes([]);
      console.error('Error fetching nodes:', err);
    }
  };

  // Placeholder for add/remove node logic (backend integration needed)
  const handleAddNode = () => {
    alert('Node creation must be implemented in backend.');
    setShowCreateForm(false);
  };

  const handleRemoveNode = (id: number) => {
    alert('Node removal must be implemented in backend.');
  };

  // Removed duplicate handleRemoveNode declaration

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">Node Management</h2>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Node
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300 mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Add New Node</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Node Name</label>
              <input
                type="text"
                value={newNode.name}
                onChange={e => setNewNode({ ...newNode, name: e.target.value })}
                placeholder="e.g., Living Room Node"
                className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary placeholder-gray-500 dark:placeholder-dark-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Location</label>
              <input
                type="text"
                value={newNode.location}
                onChange={e => setNewNode({ ...newNode, location: e.target.value })}
                placeholder="e.g., Lab"
                className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary placeholder-gray-500 dark:placeholder-dark-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">Description</label>
              <input
                type="text"
                value={newNode.description}
                onChange={e => setNewNode({ ...newNode, description: e.target.value })}
                placeholder="Optional description"
                className="w-full border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 bg-white dark:bg-dark-card text-gray-900 dark:text-dark-text-primary placeholder-gray-500 dark:placeholder-dark-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
              />
            </div>
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAddNode}
              className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-300"
            >
              Add Node
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border border-gray-300 dark:border-dark-border text-gray-700 dark:text-dark-text-secondary rounded-lg hover:bg-gray-50 dark:hover:bg-dark-card transition-colors duration-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-200 dark:border-dark-border overflow-hidden transition-colors duration-300">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-dark-border">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary">Registered Nodes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-dark-border">
            <thead className="bg-gray-50 dark:bg-dark-card">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Node Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Node ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-dark-text-muted uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-surface divide-y divide-gray-200 dark:divide-dark-border">
              {nodes.map((node: any) => (
                <tr key={node.node_id}>
                  <td className="px-6 py-4 whitespace-nowrap">{node.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{node.node_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{node.location}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{node.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleRemoveNode(node.node_id)}
                      className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 transition-colors duration-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}