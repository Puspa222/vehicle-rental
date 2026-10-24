// ── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'CUSTOMER' | 'BUSINESS_OWNER';
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse extends User {
  access_token: string;
}

// ── Location ────────────────────────────────────────────────────────────────

export interface Address {
  id?: string;
  district: string;
  latitude: number;
  longitude: number;
  local_body: string;
  province: string;
  tole: string;
  ward_no: string;
  zip_code: string;
  location_url?: string;
  distance_km?: number;
}

export interface Province {
  province_id: string;
  english_name: string;
  nepali_name: string;
}

export interface District {
  district_id: string;
  province_id: string;
  english_name: string;
  nepali_name: string;
}

export interface LocalBody {
  localbody_id: string;
  district_id: string;
  english_name: string;
  nepali_name: string;
}

// ── Business ────────────────────────────────────────────────────────────────

export interface BusinessDetail {
  id?: string;
  owner_id?: string;
  business_name: string;
  business_photo?: string;
  pan_number: string;
  registration_number: string;
  address: Address;
  details_completed: boolean;
  kyc_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  average_rating?: number;
  total_reviews?: number;
}

export interface BusinessOwnerDetail {
  id?: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  address: string;
  contact_number1: string;
  contact_number2?: string;
  citizenship_front: string;
  citizenship_back: string;
  created_at?: string;
  updated_at?: string;
}

export interface Me {
  business_details?: BusinessDetail;
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// ── Vehicles ────────────────────────────────────────────────────────────────

export interface Vehicle {
  id: string;
  type: string;
  fuel_type: string;
  photos: string[];
  total_number: number;
  available_number: number;
  company: string;
  model: string;
  pricing_type: string;
  amount: number;
  note?: string;
  business_id?: string;
}

export interface VehicleCreateDTO {
  type: string;
  fuel_type: string;
  photos: string[];
  total_number: number;
  available_number: number;
  company: string;
  model: string;
  pricing_type: string;
  amount: number;
  note?: string;
}

export interface PaginatedVehicles {
  total: number;
  items: Vehicle[];
  has_next: boolean;
}

export interface PaginatedBusinessDetails {
  total: number;
  items: BusinessDetail[] | null;
  has_next: boolean;
  has_before: boolean;
  next_cursor?: string;
  before_cursor?: string;
  unread_count: number;
}

// ── Constants ────────────────────────────────────────────────────────────────

export const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Bicycle', 'Scooter', 'Jeep'] as const;
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'] as const;
export const PRICING_TYPES = ['Hourly', 'Daily', 'Weekly', 'Monthly'] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];
export type FuelType = (typeof FUEL_TYPES)[number];
export type PricingType = (typeof PRICING_TYPES)[number];

// ── Bookings ────────────────────────────────────────────────────────────────

export type BookingStatus = 'BOOKED' | 'PICKED_UP' | 'COMPLETED' | 'CANCELED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';

export interface BookingBusiness {
  id: string;
  business_name: string;
  business_photo: string;
}

export interface BookingUser {
  id: string;
  full_name: string;
  email: string;
}

export interface Booking {
  id: string;
  vehicle_id: string;
  business_id: string;
  user_id: string;
  booked_vehicle_quantity: number;
  booking_status: BookingStatus;
  payment_status: PaymentStatus;
  pick_up_date: string;
  return_date: string;
  rental_duration: number;
  price_per_unit: number;
  pricing_type: string;
  total_cost: number;
  remarks: string;
  created_at: string;
  updated_at: string;
  business?: BookingBusiness;
  user?: BookingUser;
}

export interface BookingCreateDTO {
  vehicle_id: string;
  booked_vehicle_quantity: number;
  pick_up_date: string;
  return_date: string;
  rental_duration: number;
  price_per_unit?: number;
  pricing_type?: string;
  total_cost?: number;
  remarks: string;
}

export interface BookingCreateResponseDTO {
  booking: Booking;
  pidx: string;
  payment_url: string;
}

export interface PaymentVerifyResponseDTO {
  message: string;
  payment_status: string;
  booking_status: string;
  booking: Booking;
}

export interface PaginatedBookings {
  items: Booking[] | null;
  total: number;
  has_next: boolean;
  has_before: boolean;
  next_cursor?: string;
  before_cursor?: string;
  unread_count: number;
}

export interface BookingCount {
  total: number;
  booked: number;
  completed: number;
  picked_up: number;
  cancelled: number;
}

// ── Reviews ──────────────────────────────────────────────────────────────────

export interface MyReview {
  id: string;
  rating: number;
  review: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessReview {
  id: string;
  rating: number;
  review: string | null;
  user_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface BusinessReviewsResponseDTO {
  average_rating: number;
  my_review: MyReview | null;
  reviews: BusinessReview[] | null;
  total_reviews: number;
}

export interface CreateReviewDTO {
  rating: number;
  review?: string | null;
}

export interface UpdateReviewDTO {
  rating: number;
  review?: string | null;
}
