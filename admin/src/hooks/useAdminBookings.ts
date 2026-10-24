import { useQuery } from '@tanstack/react-query';
import type { AdminBooking, PaginatedAdminBookings } from '../types';
import { request, RESOURCE } from '../lib/apiClient';
import { useAuthStore } from '../stores/authStore';

export interface BookingItem {
  id: string;
  businessId: string;
  businessName: string;
  businessPhoto: string;
  userId: string;
  userName: string;
  userEmail: string;
  vehicleId: string;
  bookedVehicleQuantity: number;
  bookingStatus: string;
  paymentStatus: string;
  pricingType: string;
  pricePerUnit: number;
  rentalDuration: number;
  totalCost: number;
  pickUpDate: string;
  returnDate: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export function useAdminBookings() {
  const { isAuthenticated } = useAuthStore();

  const query = useQuery({
    queryKey: ['adminBookings'],
    queryFn: async () => {
      const data = await request<PaginatedAdminBookings>('GET', '/admin/bookings?page=1&limit=1000', {
        resourceId: RESOURCE.BOOKING,
      });

      const items = data?.items || [];
      const mapped: BookingItem[] = items.map((b: AdminBooking) => ({
        id: b.id,
        businessId: b.business_id,
        businessName: b.business?.business_name || 'Unknown Business',
        businessPhoto: b.business?.business_photo || '',
        userId: b.user_id,
        userName: b.user?.full_name || 'Unknown User',
        userEmail: b.user?.email || '',
        vehicleId: b.vehicle_id,
        bookedVehicleQuantity: b.booked_vehicle_quantity,
        bookingStatus: b.booking_status,
        paymentStatus: b.payment_status,
        pricingType: b.pricing_type,
        pricePerUnit: b.price_per_unit,
        rentalDuration: b.rental_duration,
        totalCost: b.total_cost,
        pickUpDate: new Date(b.pick_up_date).toLocaleDateString(),
        returnDate: new Date(b.return_date).toLocaleDateString(),
        remarks: b.remarks,
        createdAt: new Date(b.created_at).toLocaleDateString(),
        updatedAt: new Date(b.updated_at).toLocaleDateString(),
      }));

      return {
        bookings: mapped,
        total: data?.total || 0,
      };
    },
    enabled: isAuthenticated,
  });

  return {
    bookings: query.data?.bookings || [],
    total: query.data?.total || 0,
    loading: query.isLoading,
    refetch: query.refetch,
  };
}