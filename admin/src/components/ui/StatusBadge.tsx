import React from 'react';
import type { BusinessStatus, UserStatus, LogType } from '../../types';

type BadgeVariant = BusinessStatus | UserStatus | LogType | 'default';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label?: string;
  size?: 'sm' | 'md';
}

const VARIANT_CLASSES: Record<string, string> = {
  Approved:  'badge-approved',
  Active:    'badge-approved',
  success:   'badge-approved',
  Pending:   'badge-pending',
  warning:   'badge-pending',
  Rejected:  'badge-rejected',
  Suspended: 'badge-rejected',
  error:     'badge-rejected',
  info:      'badge-info',
  default:   'badge-info',
};

const SIZE_CLASSES: Record<string, string> = {
  sm: 'px-2 py-0.5 text-[0.7rem]',
  md: 'px-2.5 py-1 text-xs',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label, size = 'md' }) => {
  const variantCls = VARIANT_CLASSES[variant] ?? 'badge-info';
  const sizeCls = SIZE_CLASSES[size];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-bold whitespace-nowrap ${variantCls} ${sizeCls}`}>
      {label ?? variant}
    </span>
  );
};
