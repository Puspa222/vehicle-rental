import React from 'react';
import {
  Booking,
  BookingStatus,
  BookingStatusBooked,
  BookingStatusPickedUp,
  BookingStatusCompleted,
  BookingStatusCancelled,
} from '@/lib/types';
import { formatCurrency, formatDate, bookingStatusColor, paymentStatusColor } from '@/lib/utils';
import { Calendar, Clock, MapPin, User, ChevronDown } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Select } from './ui/Select';

interface BookingCardProps {
  booking: Booking;
  variant: 'customer' | 'partner';
  onStatusChange?: (booking: Booking, newStatus: BookingStatus) => void;
}

export function BookingCard({ booking, variant, onStatusChange }: BookingCardProps) {
  const isPartner = variant === 'partner';

  return (
    <div className="bg-white border border-slate-100 shadow-card rounded-2xl overflow-hidden mb-4 hover:shadow-glass hover:-translate-y-0.5 transition-all duration-200">
      <div className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`badge ${bookingStatusColor(booking.booking_status)}`}>
                {booking.booking_status.replace('_', ' ')}
              </span>
              <span className={`badge ${paymentStatusColor(booking.payment_status)}`}>
                Payment: {booking.payment_status}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Booking #{booking.id.slice(-6).toUpperCase()}
            </h3>

            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(booking.pick_up_date)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <Clock className="w-4 h-4" />
                <span>{booking.rental_duration} {booking.pricing_type.toLowerCase()}(s)</span>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm text-slate-600 mb-0.5">Total Amount</p>
            <p className="text-xl font-bold text-accent">
              {formatCurrency(booking.total_cost)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-100/50 border border-slate-300/50">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
              Vehicle Info
            </p>
            <p className="text-sm font-medium text-slate-800">
              Qty: {booking.booked_vehicle_quantity}
              <span className="text-slate-600 ml-1">@ {formatCurrency(booking.price_per_unit)}/{booking.pricing_type.toLowerCase()}</span>
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
              {isPartner ? 'Customer Info' : 'Business Info'}
            </p>
            {isPartner ? (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-medium text-slate-800">{booking.user?.full_name}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-medium text-slate-800">{booking.business?.business_name}</span>
              </div>
            )}
          </div>
        </div>

        {booking.remarks && (
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Remarks</p>
            <p className="text-sm text-slate-700 italic">"{booking.remarks}"</p>
          </div>
        )}
      </div>

      {isPartner && onStatusChange && (
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Change Status:</span>
            <select
              value={booking.booking_status}
              onChange={(e) => onStatusChange(booking, e.target.value as BookingStatus)}
              className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent/40 cursor-pointer shadow-sm"
            >
              <option value={BookingStatusBooked}>BOOKED (Active)</option>
              <option value={BookingStatusPickedUp}>PICKED UP</option>
              <option value={BookingStatusCompleted}>COMPLETED</option>
              <option value={BookingStatusCancelled}>CANCELED</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            {booking.booking_status === BookingStatusBooked && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:text-danger-light hover:bg-danger/10 text-xs"
                  onClick={() => onStatusChange(booking, BookingStatusCancelled)}
                >
                  Cancel Booking
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="text-xs"
                  onClick={() => onStatusChange(booking, BookingStatusPickedUp)}
                >
                  Mark Picked Up
                </Button>
              </>
            )}

            {booking.booking_status === BookingStatusPickedUp && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:text-danger-light hover:bg-danger/10 text-xs"
                  onClick={() => onStatusChange(booking, BookingStatusCancelled)}
                >
                  Cancel Booking
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="text-xs"
                  onClick={() => onStatusChange(booking, BookingStatusCompleted)}
                >
                  Mark Completed
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
