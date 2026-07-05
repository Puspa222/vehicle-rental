import React from 'react';
import type { BusinessStatus, UserStatus, LogType } from '../../types';

type BadgeVariant = BusinessStatus | UserStatus | LogType | 'default';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label?: string;
  size?: 'sm' | 'md';
}

// Maps variant → CSS class suffix (see index.css)
const VARIANT_MAP: Record<string, string> = {
  Approved: 'approved',
  Active:   'approved',
  success:  'approved',
  Pending:  'pending',
  warning:  'pending',
  Rejected: 'rejected',
  Suspended:'rejected',
  error:    'rejected',
  info:     'info',
  default:  'info',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label, size = 'md' }) => {
  const cls = VARIANT_MAP[variant] ?? 'info';
  return (
    <span className={`status-badge status-badge--${cls} status-badge--${size}`}>
      {label ?? variant}
    </span>
  );
};
