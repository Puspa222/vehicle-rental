// ─── Shared Types ────────────────────────────────────────────────────────────

export type BusinessStatus = 'Pending' | 'Approved' | 'Rejected';
export type UserRole = 'Customer' | 'Business Owner' | 'Admin';
export type UserStatus = 'Active' | 'Suspended';
export type LogType = 'info' | 'success' | 'warning' | 'error';
export type NavTab = 'dashboard' | 'businesses' | 'users' | 'reports';

// ─── Business Owner ──────────────────────────────────────────────────────────

export interface BusinessOwner {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  registrationNumber: string;
  status: BusinessStatus;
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
