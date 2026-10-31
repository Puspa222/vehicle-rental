import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  BookingStatusPending,
  BookingStatusBooked,
  BookingStatusPickedUp,
  BookingStatusCompleted,
  BookingStatusCancelled,
  PaymentStatusPaid,
  PaymentStatusCompleted,
  PaymentStatusPending,
  PaymentStatusInitiated,
  PaymentStatusUnpaid,
  PaymentStatusFailed,
  PaymentStatusRefunded,
  KYCStatusApproved,
  KYCStatusPending,
  KYCStatusRejected,
  KYCStatusReSubmitted,
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  DEFAULT_DATE_LOCALE,
} from './constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, locale = DEFAULT_DATE_LOCALE): string {
  return new Date(dateStr).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(
  amount: number,
  currency = DEFAULT_CURRENCY,
  locale = DEFAULT_LOCALE,
): string {
  return `${currency} ${amount.toLocaleString(locale)}`;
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
    case BookingStatusBooked:
      return 'bg-primary-500/20 text-primary-300 border border-primary-500/30';
    case BookingStatusPickedUp:
      return 'bg-accent-light/10 text-accent border border-accent/30';
    case BookingStatusCompleted:
      return 'bg-success-light/10 text-success border border-success/30';
    case BookingStatusCancelled:
      return 'bg-danger-light/10 text-danger border border-danger/30';
    case BookingStatusPending:
      return 'bg-warning-light/10 text-warning border border-warning/30';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}

export function paymentStatusColor(status: string): string {
  switch (status) {
    case PaymentStatusPaid:
    case PaymentStatusCompleted:
      return 'bg-success-light/10 text-success border border-success/30';
    case PaymentStatusPending:
    case PaymentStatusInitiated:
    case PaymentStatusUnpaid:
      return 'bg-warning-light/10 text-warning border border-warning/30';
    case PaymentStatusFailed:
      return 'bg-danger-light/10 text-danger border border-danger/30';
    case PaymentStatusRefunded:
      return 'bg-slate-200/50 text-slate-700 border border-slate-300';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}

export function kycStatusColor(status: string): string {
  switch (status) {
    case KYCStatusApproved:
      return 'bg-success-light/10 text-success border border-success/30';
    case KYCStatusPending:
    case KYCStatusReSubmitted:
      return 'bg-warning-light/10 text-warning border border-warning/30';
    case KYCStatusRejected:
      return 'bg-danger-light/10 text-danger border border-danger/30';
    default:
      return 'bg-slate-200/50 text-slate-600 border border-slate-300';
  }
}
