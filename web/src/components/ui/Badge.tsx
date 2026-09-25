import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    primary: 'bg-primary-50 text-primary-700 border border-primary-200',
    success: 'bg-success-light text-success-dark border border-success-light',
    warning: 'bg-warning-light text-warning-dark border border-warning-light',
    danger: 'bg-danger-light text-danger-dark border border-danger-light',
  };

  return (
    <span className={cn('badge', variantStyles[variant], className)} {...props}>
      {children}
    </span>
  );
}
