import React from 'react';

interface LineChartProps {
  data: {
    labels: string[];
    consumption: number[];
    production: number[];
  };
  height: number;
}

export default function LineChart({ data, height }: LineChartProps) {
  const maxValue = Math.max(...data.consumption, ...data.production);
  const padding = 40;
  const chartWidth = 800;
  const chartHeight = height - padding * 2;

  const getPoints = (values: number[]) => {
    return values.map((value, index) => {
      const x = padding + (index / (values.length - 1)) * (chartWidth - padding * 2);
      const y = padding + chartHeight - (value / maxValue) * chartHeight;
      return `${x},${y}`;
    }).join(' ');
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg width={chartWidth} height={height} className="w-full">
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" className="text-gray-200 dark:text-dark-border"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Y-axis labels */}
        {[0, 25, 50, 75, 100].map((percent) => {
          const y = padding + chartHeight - (percent / 100) * chartHeight;
          const value = (maxValue * percent / 100).toFixed(0);
          return (
            <g key={percent}>
              <line
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className="text-gray-200 dark:text-dark-border"
              />
              <text
                x={padding - 10}
                y={y + 5}
                textAnchor="end"
                className="text-xs fill-gray-500 dark:fill-dark-text-muted"
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* X-axis labels */}
        {data.labels.map((label, index) => {
          const x = padding + (index / (data.labels.length - 1)) * (chartWidth - padding * 2);
          return (
            <text
              key={index}
              x={x}
              y={height - 10}
              textAnchor="middle"
              className="text-xs fill-gray-500 dark:fill-dark-text-muted"
            >
              {label}
            </text>
          );
        })}

        {/* Consumption line */}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={getPoints(data.consumption)}
          className="text-blue-500 dark:text-blue-400"
        />

        {/* Production line */}
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={getPoints(data.production)}
          className="text-green-500 dark:text-green-400"
        />

        {/* Data points for consumption */}
        {data.consumption.map((value, index) => {
          const x = padding + (index / (data.consumption.length - 1)) * (chartWidth - padding * 2);
          const y = padding + chartHeight - (value / maxValue) * chartHeight;
          return (
            <circle
              key={`consumption-${index}`}
              cx={x}
              cy={y}
              r="4"
              fill="currentColor"
              className="hover:r-6 transition-all cursor-pointer text-blue-500 dark:text-blue-400"
            />
          );
        })}

        {/* Data points for production */}
        {data.production.map((value, index) => {
          const x = padding + (index / (data.production.length - 1)) * (chartWidth - padding * 2);
          const y = padding + chartHeight - (value / maxValue) * chartHeight;
          return (
            <circle
              key={`production-${index}`}
              cx={x}
              cy={y}
              r="4"
              fill="currentColor"
              className="hover:r-6 transition-all cursor-pointer text-green-500 dark:text-green-400"
            />
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex justify-center space-x-6 mt-4">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 dark:bg-blue-400 rounded"></div>
          <span className="text-sm text-gray-600 dark:text-dark-text-secondary">Consumption</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 dark:bg-green-400 rounded"></div>
          <span className="text-sm text-gray-600 dark:text-dark-text-secondary">Solar Production</span>
        </div>
      </div>
    </div>
  );
}