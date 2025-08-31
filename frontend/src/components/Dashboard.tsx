
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Battery, Zap, Sun, Home, TrendingUp, AlertTriangle } from 'lucide-react';
import EnergyGauge from './EnergyGauge';
import LineChart from './LineChart';
import BatteryWidget from './BatteryWidget';

// Accept setActiveTab as prop for navigation
interface DashboardProps {
  setActiveTab?: (tab: string) => void;
}

export default function Dashboard(props: DashboardProps) {

  const { setActiveTab } = props;
  const [realTimeData, setRealTimeData] = useState({
    voltage: 220.5,
    current: 15.2,
    activePower: 0,
    powerFactor: 0,
    totalConsumption: 0,
    solarProduction: 0,
    batteryPercentage: 78,
  });

  // Nodes fetched from backend
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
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
    fetchNodes();
    const interval = setInterval(fetchNodes, 30000);
    return () => clearInterval(interval);
  }, []);

  // Backend metrics state
  const [backendMetrics, setBackendMetrics] = useState<{
  voltage_avg: number | null;
  current_avg: number | null;
  active_power_sum?: number | null;
}>({ voltage_avg: null, current_avg: null, active_power_sum: null });
  // Fetch averages (voltage & current)
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        console.log('Calling /metrics/average');
        const res = await axios.get('/metrics/average');
        console.log('/metrics/average response:', res.data);
        if (res.data.active_power_sum !== undefined) {
          console.log('Total active power (sum across all nodes):', res.data.active_power_sum, 'W');
        }
        setBackendMetrics({
          voltage_avg: res.data.voltage_avg,
          current_avg: res.data.current_avg,
          active_power_sum: res.data.active_power_sum ?? 0
        });
        setRealTimeData(prev => ({
          ...prev,
          activePower: res.data.active_power_sum !== undefined ? res.data.active_power_sum : prev.activePower
        }));
      } catch (err) {
        setBackendMetrics({ voltage_avg: null, current_avg: null });
        console.error('Error fetching backend metrics:', err);
      }
    };
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch total consumption, active power, power factor
  useEffect(() => {
    const fetchEnergyStats = async () => {
      try {
        console.log('Calling /metrics/total_consumption');
        const consRes = await axios.get('/metrics/total_consumption');
        console.log('/metrics/total_consumption response:', consRes.data);
        if (consRes.data.total_kwh !== undefined) {
          console.log('Total consumption (sum of active power):', consRes.data.total_kwh, 'Wh (last 30s)');
        }
        console.log('Calling /metrics/total_power');
        const powerRes = await axios.get('/metrics/total_power');
        console.log('/metrics/total_power response:', powerRes.data);
        console.log('Calling /metrics/avg_pf');
        const pfRes = await axios.get('/metrics/avg_pf');
        console.log('/metrics/avg_pf response:', pfRes.data);

        setRealTimeData(prev => ({
          ...prev,
          totalConsumption: consRes.data.total_kwh !== undefined ? consRes.data.total_kwh : prev.totalConsumption,
          activePower: powerRes.data.total_power_kw !== undefined ? powerRes.data.total_power_kw : prev.activePower,
          powerFactor: pfRes.data.avg_pf !== undefined ? pfRes.data.avg_pf : prev.powerFactor,
        }));

      } catch (err) {
        console.error('Error fetching energy stats:', err);
      }
    };

    fetchEnergyStats();
    const interval = setInterval(fetchEnergyStats, 30000);
    return () => clearInterval(interval);
  }, []);


  // Chart Data (real 24h data from backend)
  const [chartData, setChartData] = useState<{ labels: string[]; consumption: number[]; production: number[] }>({ labels: [], consumption: [], production: [] });

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await axios.get('/energy_overview');
        if (Array.isArray(res.data)) {
          // Only use active_power readings for chart
          const filtered = res.data.filter((r: any) => r.field === 'active_power');
          // Group by hour
          const hourly: { [hour: string]: number } = {};
          filtered.forEach((r: any) => {
            const hour = new Date(r.time).getHours().toString().padStart(2, '0') + ':00';
            hourly[hour] = (hourly[hour] || 0) + r.value;
          });
          const labels = Object.keys(hourly);
          const consumption = Object.values(hourly);
          // No production data yet, so pass empty array
          setChartData({ labels, consumption, production: [] });
        } else {
          setChartData({ labels: [], consumption: [], production: [] });
        }
      } catch (err) {
        setChartData({ labels: [], consumption: [], production: [] });
        console.error('Error fetching energy overview:', err);
      }
    };
    fetchChartData();
  }, []);

  // Battery percentage simulation only
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        batteryPercentage: Math.max(20, Math.min(100, prev.batteryPercentage + (Math.random() - 0.5) * 2))
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'normal': return 'bg-green-100';
      case 'warning': return 'bg-yellow-100';
      case 'critical': return 'bg-red-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Consumption */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border hover:shadow-md dark:hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Total Consumption</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">{typeof realTimeData.totalConsumption === 'number' && !isNaN(realTimeData.totalConsumption) ? realTimeData.totalConsumption.toFixed(2) : '0.00'} kWh</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <Zap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* Solar Production */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border hover:shadow-md dark:hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Solar Production</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">{typeof realTimeData.solarProduction === 'number' && !isNaN(realTimeData.solarProduction) ? realTimeData.solarProduction.toFixed(0) : '0'} kWh</p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
              <Sun className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Active Power */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border hover:shadow-md dark:hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Active Power</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">{typeof realTimeData.activePower === 'number' && !isNaN(realTimeData.activePower) ? realTimeData.activePower.toFixed(2) : '0.00'} W</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        {/* Power Factor */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border hover:shadow-md dark:hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-dark-text-secondary">Power Factor</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-dark-text-primary">{typeof realTimeData.powerFactor === 'number' && !isNaN(realTimeData.powerFactor) ? realTimeData.powerFactor.toFixed(2) : '0.00'}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <Zap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Energy Gauges and Battery */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Real-time Metrics</h3>
            <div className="grid grid-cols-2 gap-6">
              <EnergyGauge
                title="Voltage"
                value={backendMetrics.voltage_avg ?? 0}
                unit="V"
                min={200}
                max={240}
                color="blue"
              />
              <EnergyGauge
                title="Current"
                value={backendMetrics.current_avg ?? 0}
                unit="A"
                min={0}
                max={30}
                color="green"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
          <BatteryWidget percentage={realTimeData.batteryPercentage} />
        </div>
      </div>

      {/* Node Status */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Node Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {nodes.length === 0 ? (
            <div className="col-span-4 text-center text-gray-500">No nodes found.</div>
          ) : (
          nodes.map((node: any) => (
            <div
              key={node.node_id}
              className={`p-4 rounded-lg border-2 bg-gray-100 transition-colors duration-300 cursor-pointer hover:bg-blue-100`}
              onClick={() => setActiveTab && setActiveTab('nodes')}
            >
              <div className="flex items-center justify-between mb-2">
                <Home className="h-5 w-5 text-blue-600" />
              </div>
              <h4 className="font-medium text-gray-900">{node.name}</h4>
              <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{node.location}</p>
              <p className="text-xs text-gray-400">{node.description}</p>
            </div>
          ))
          )}
        </div>
      </div>

      {/* Energy Chart */}
      <div className="bg-white dark:bg-dark-surface p-6 rounded-xl shadow-sm border border-gray-200 dark:border-dark-border transition-colors duration-300">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Energy Overview (24h)</h3>
        <LineChart
          data={{ labels: chartData.labels, consumption: chartData.consumption, production: chartData.production }}
          height={300}
        />
      </div>
    </div>
  );
}
