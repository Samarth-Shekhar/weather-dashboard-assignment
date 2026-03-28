import React from 'react';

const MetricCard = ({ icon: Icon, title, value, unit, extraClass = "" }) => {
  return (
    <div className={`metric-card ${extraClass}`}>
      <div className="flex justify-between items-center text-muted">
        <span className="text-xs font-bold uppercase">{title}</span>
        {Icon && <Icon size={16} className="metric-icon" />}
      </div>
      <div className="flex items-end gap-2 mt-auto">
        <span className="metric-value">{value}</span>
        {unit && <span className="text-sm text-muted mb-1">{unit}</span>}
      </div>
    </div>
  );
};

export default MetricCard;
