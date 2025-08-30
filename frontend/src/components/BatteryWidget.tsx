import React from 'react';
import { Battery, BatteryLow, Zap } from 'lucide-react';

interface BatteryWidgetProps {
  percentage: number;
}

export default function BatteryWidget({ percentage }: BatteryWidgetProps) {
  const getStatusColor = () => {
    if (percentage > 60) return 'text-green-600';
    if (percentage > 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBg = () => {
    if (percentage > 60) return 'bg-green-100';
    if (percentage > 30) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getBatteryIcon = () => {
    if (percentage < 20) return BatteryLow;
    return Battery;
  };

  const BatteryIcon = getBatteryIcon();

  return (
    <div className="text-center">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-text-primary mb-4">Solar Battery Storage</h3>
      
      <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getStatusBg()} mb-4`}>
        <BatteryIcon className={`h-10 w-10 ${getStatusColor()}`} />
      </div>
      
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm text-gray-600 dark:text-dark-text-secondary mb-1">
            <span>Charge Level</span>
            <span>{percentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-dark-card rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${
                percentage > 60 ? 'bg-green-500' : percentage > 30 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-dark-text-secondary">Status</p>
            <p className={`font-medium ${getStatusColor()}`}>
              {percentage > 80 ? 'Charging' : percentage < 20 ? 'Low' : 'Normal'}
            </p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-dark-text-secondary">Cycles</p>
            <p className="font-medium text-gray-900 dark:text-dark-text-primary">1,247</p>
          </div>
        </div>

        {percentage < 20 && (
          <div className="flex items-center space-x-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <Zap className="h-4 w-4 text-red-600" />
            <p className="text-sm text-red-700 dark:text-red-400">Low battery alert</p>
          </div>
        )}
      </div>
    </div>
  );
}