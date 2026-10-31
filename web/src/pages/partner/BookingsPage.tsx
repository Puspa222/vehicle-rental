import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { BookingCard } from '@/components/BookingCard';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Clock } from 'lucide-react';
import {
  Booking,
  BookingStatus,
  BookingStatusBooked,
  BookingStatusPickedUp,
  BookingStatusCompleted,
  BookingStatusCancelled,
} from '@/lib/types';
import { useToast } from '@/hooks/useToast';
import { useUIStore } from '@/stores/uiStore';
import { Pagination } from '@/components/ui/Pagination';

export function PartnerBookingsPage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  const { openConfirm } = useUIStore();

  const { data, isLoading } = useQuery({
    queryKey: ['partner-bookings', activeTab, page],
    queryFn: () => api.bookings.getBusinessBookings({
      ...(activeTab !== 'ALL' ? { booking_status: activeTab } : {}),
      page: page.toString(),
      limit: itemsPerPage.toString()
    }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      api.bookings.updateBusinessStatus(id, status),
    onSuccess: () => {
      success('Booking status updated successfully');
      queryClient.invalidateQueries({ queryKey: ['partner-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking-stats'] });
    },
    onError: (err: any) => {
      toastError(err.message || 'Failed to update status');
    }
  });

  const handleStatusChange = (booking: Booking, newStatus: BookingStatus) => {
    if (booking.booking_status === newStatus) return;

    openConfirm({
      title: 'Confirm Status Update',
      message: `Are you sure you want to change the status of Booking #${booking.id.slice(-6).toUpperCase()} to ${newStatus.replace('_', ' ')}?`,
      confirmLabel: 'Update Status',
      variant: newStatus === BookingStatusCancelled ? 'destructive' : 'default',
      onConfirm: async () => {
        await updateStatusMutation.mutateAsync({ id: booking.id, status: newStatus });
      }
    });
  };

  const tabs = [
    { id: 'ALL', label: 'All' },
    { id: BookingStatusBooked, label: 'Active' },
    { id: BookingStatusPickedUp, label: 'Picked Up' },
    { id: BookingStatusCompleted, label: 'Completed' },
    { id: BookingStatusCancelled, label: 'Canceled' },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Bookings</h1>
        <p className="text-slate-600 mt-1">Manage your customer bookings.</p>
      </div>

      <div className="flex overflow-x-auto pb-2 mb-6 gap-2 hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setPage(1); // Reset page on tab change
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-accent text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" className="text-accent" />
        </div>
      ) : data?.items && data.items.length > 0 ? (
        <div className="space-y-4">
          <div className="space-y-4">
            {data.items.map((booking) => (
              <BookingCard 
                key={booking.id} 
                booking={booking} 
                variant="partner" 
                onStatusChange={handleStatusChange} 
              />
            ))}
          </div>
          
          <Pagination
            currentPage={page}
            totalItems={data.total || 0}
            itemsPerPage={itemsPerPage}
            onPageChange={setPage}
          />
        </div>
      ) : (
        <EmptyState
          icon={Clock}
          title="No bookings found"
          description={`You don't have any ${activeTab !== 'ALL' ? activeTab.toLowerCase() : ''} bookings yet.`}
        />
      )}
    </div>
  );
}
