import React from 'react';

interface EnergyGaugeProps {
  title: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  color: 'blue' | 'green' | 'yellow' | 'red';
}

export default function EnergyGauge({ title, value, unit, min, max, color }: EnergyGaugeProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const safePercentage = Math.max(0, Math.min(100, percentage));
  
  const colorClasses = {
    blue: 'stroke-blue-600',
    green: 'stroke-green-600',
    yellow: 'stroke-yellow-600',
    red: 'stroke-red-600'
  };

  const bgColorClasses = {
    blue: 'stroke-blue-200 dark:stroke-blue-800',
    green: 'stroke-green-200 dark:stroke-green-800',
    yellow: 'stroke-yellow-200 dark:stroke-yellow-800',
    red: 'stroke-red-200 dark:stroke-red-800'
  };

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(safePercentage / 100) * circumference} ${circumference}`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="120" height="120" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className={bgColorClasses[color]}
          />
          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
            className={`${colorClasses[color]} transition-all duration-1000 ease-out`}
            style={{ strokeDashoffset: 0 }}
          />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-gray-900 dark:text-dark-text-primary">{value.toFixed(1)}</span>
          <span className="text-sm text-gray-500 dark:text-dark-text-muted">{unit}</span>
        </div>
      </div>
      
      <h4 className="mt-3 text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{title}</h4>
      <div className="flex justify-between w-full mt-1 text-xs text-gray-500 dark:text-dark-text-muted">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}