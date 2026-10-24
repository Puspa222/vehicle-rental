// ─── Shared Types ────────────────────────────────────────────────────────────

export type BusinessStatus = 'Pending' | 'Approved' | 'Rejected';
export type UserRole = 'Customer' | 'Business Owner' | 'Admin';
export type UserStatus = 'Active' | 'Suspended';
export type LogType = 'info' | 'success' | 'warning' | 'error';
export type NavTab = 'dashboard' | 'businesses' | 'users' | 'reports';

// ─── Business Owner ──────────────────────────────────────────────────────────

export interface BusinessOwner {
  id: string;
  name: string; // fallback for full name
  businessDetailId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  businessName: string;
  email: string;
  phone: string; // equivalent to contact_number1
  contactNumber2?: string;
  registrationNumber: string;
  panNumber: string;
  panPhoto?: string;
  address: string;
  citizenshipFront?: string;
  citizenshipBack?: string;
  businessPhoto?: string;
  registrationPhoto?: string;
  status: BusinessStatus;
  kycStatus: string;
  dateRegistered: string;
  fleetSize: number;
  documentName: string;
  location: string;
}


// ─── User ────────────────────────────────────────────────────────────────────

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  totalRentals: number;
  dateJoined: string;
}

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface DashboardStats {
  totalUsers: number;
  activeBusinesses: number;
  pendingApprovals: number;
  totalRentals: number;
  revenue: number;
}

// ─── Report / Audit Log ──────────────────────────────────────────────────────

export interface ReportLog {
  id: string;
  timestamp: string;
  type: LogType;
  module: string;
  message: string;
}

// ─── Revenue Chart ───────────────────────────────────────────────────────────

export interface RevenueDataPoint {
  month: string;
  value: number;
  percent: number;
}

// ── Booking response shapes ──────────────────────────────────────────────────

export interface BookingBusiness {
  business_name: string;
  business_photo: string;
  id: string;
}

export interface BookingUser {
  email: string;
  full_name: string;
  id: string;
}

export interface AdminBooking {
  id: string;
  booked_vehicle_quantity: number;
  booking_status: string;
  business: BookingBusiness;
  business_id: string;
  created_at: string;       // ISO 8601 date string
  payment_status: string;
  pick_up_date: string;     // ISO 8601 date string
  price_per_unit: number;
  pricing_type: string;
  remarks: string;
  rental_duration: number;
  return_date: string;      // ISO 8601 date string
  total_cost: number;
  updated_at: string;       // ISO 8601 date string
  user: BookingUser;
  user_id: string;
  vehicle_id: string;
}

export interface PaginatedAdminBookings {
  before_cursor: string;
  has_before: boolean;
  has_next: boolean;
  items: AdminBooking[];
  next_cursor: string;
  total: number;
  total_negative: number;
  total_positive: number;
  unread_count: number;
}