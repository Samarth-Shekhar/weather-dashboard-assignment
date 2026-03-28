import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Brush, Legend 
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="font-bold mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color, margin: 0, fontSize: '0.875rem' }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const HourlyChart = ({ data, dataKey, dataKey2, name, name2, color, color2 }) => {
  return (
    <div className="chart-container" style={{ marginBottom: "32px", height: "250px", minWidth: 0, minHeight: 0 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
          <XAxis 
            dataKey="time" 
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            axisLine={{ stroke: 'var(--chart-grid)' }}
            tickLine={false}
          />
          <YAxis 
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--chart-cursor)' }} />
          {dataKey2 && <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />}
          
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            name={name}
            stroke={color} 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: color, stroke: 'var(--bg-dark)', strokeWidth: 2 }}
          />
          
          {dataKey2 && (
            <Line 
              type="monotone" 
              dataKey={dataKey2} 
              name={name2}
              stroke={color2} 
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, fill: color2, stroke: 'var(--bg-dark)', strokeWidth: 2 }}
            />
          )}
          
          <Brush 
            dataKey="time" 
            height={20} 
            stroke="var(--chart-brush-stroke)" 
            fill="var(--chart-brush-fill)"
            tickFormatter={() => ''}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HourlyChart;
