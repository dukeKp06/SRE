import React from 'react';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

const statusConfig = {
  Online: {
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600'
  },
  Degraded: {
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: AlertCircle,
    iconColor: 'text-yellow-600'
  },
  Offline: {
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle,
    iconColor: 'text-red-600'
  }
};

const StatusBadge = ({ status, showIcon = true, size = 'sm' }) => {
  const config = statusConfig[status];
  const Icon = config?.icon;
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };
  
  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  if (!config) {
    return (
      <span className={`inline-flex items-center gap-1 ${sizeClasses[size]} font-medium rounded-full border bg-gray-100 text-gray-800 border-gray-200`}>
        {showIcon && <XCircle className={`${iconSizes[size]} text-gray-600`} />}
        Unknown
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 ${sizeClasses[size]} font-medium rounded-full border ${config.color}`}>
      {showIcon && Icon && <Icon className={`${iconSizes[size]} ${config.iconColor}`} />}
      {status}
    </span>
  );
};

export default StatusBadge;
