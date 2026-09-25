import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function bookingStatusColor(status: string): string {
  switch (status) {
    case 'BOOKED':
      return 'bg-primary-500/20 text-primary-300 border border-primary-500/30';
    case 'PICKED_UP':
      return 'bg-accent-light/10 text-accent border border-accent/30';
    case 'COMPLETED':
      return 'bg-success-light/10 text-success border border-success/30';
    case 'CANCELED':
      return 'bg-danger-light/10 text-danger border border-danger/30';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}

export function paymentStatusColor(status: string): string {
  switch (status) {
    case 'PAID':
      return 'bg-success-light/10 text-success border border-success/30';
    case 'PENDING':
      return 'bg-warning-light/10 text-warning border border-warning/30';
    case 'REFUNDED':
      return 'bg-slate-200/50 text-slate-700 border border-slate-300';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}

export function kycStatusColor(status: string): string {
  switch (status) {
    case 'APPROVED':
      return 'bg-success-light/10 text-success border border-success/30';
    case 'PENDING':
      return 'bg-warning-light/10 text-warning border border-warning/30';
    case 'REJECTED':
      return 'bg-danger-light/10 text-danger border border-danger/30';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}
