import { useState, useEffect } from 'react';
import type { AdminBooking, PaginatedAdminBookings } from '../types'; // adjust path if needed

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

export function useAdminBookings(isAuthenticated: boolean = true) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async (page = 1, limit = 1000) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json, application/problem+json',
        'Content-Type': 'application/json'
      };

      const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

      const res = await fetch(`${BASE_URL}/admin/bookings?page=${page}&limit=${limit}`, { headers });
      const data: PaginatedAdminBookings = await res.json();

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

      setBookings(mapped);
      setTotal(data?.total || 0);
    } catch (err) {
      console.error("Failed to fetch bookings from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBookings();
    }
  }, [isAuthenticated]);

  return {
    bookings,
    total,
    loading,
    refetch: fetchBookings,
  };
}