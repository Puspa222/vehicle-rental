import type { UserItem, ReportLog, RevenueDataPoint } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Mock data for Users
// To replace with real API: delete this file and update useAdminData.ts
// to call the API from features/users/api/api.ts instead.
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_USERS: UserItem[] = [
  {
    id: 'u1',
    name: 'Roshan Bhatta',
    email: 'roshan.bhatta@rental.gov',
    role: 'Admin',
    status: 'Active',
    totalRentals: 0,
    dateJoined: '2026-05-01',
  },
  {
    id: 'u2',
    name: 'Puspa Bhatta',
    email: 'puspa@himalayanwheels.com',
    role: 'Business Owner',
    status: 'Active',
    totalRentals: 8,
    dateJoined: '2026-07-01',
  },
  {
    id: 'u3',
    name: 'Santosh Adhikari',
    email: 'santosh@ktmmotorental.com',
    role: 'Business Owner',
    status: 'Active',
    totalRentals: 22,
    dateJoined: '2024-03-12',
  },
  {
    id: 'u4',
    name: 'Ramesh Shrestha',
    email: 'ramesh.shrestha@gmail.com',
    role: 'Customer',
    status: 'Active',
    totalRentals: 14,
    dateJoined: '2026-06-15',
  },
  {
    id: 'u5',
    name: 'Samjhana Thapa',
    email: 'samjhana.thapa@outlook.com',
    role: 'Customer',
    status: 'Suspended',
    totalRentals: 3,
    dateJoined: '2026-06-20',
  },
  {
    id: 'u6',
    name: 'Hari Prasad',
    email: 'hari.prasad@yahoo.com',
    role: 'Customer',
    status: 'Active',
    totalRentals: 11,
    dateJoined: '2026-06-25',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Mock audit logs
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_AUDIT_LOGS: ReportLog[] = [
  { id: '1', timestamp: '2026-07-03 18:45:22', type: 'success', module: 'Auth',       message: 'Admin login successful from IP 192.168.1.15' },
  { id: '2', timestamp: '2026-07-03 16:30:10', type: 'info',    module: 'Database',   message: 'Automatic vacuum process completed for table users' },
  { id: '3', timestamp: '2026-07-03 14:03:19', type: 'success', module: 'Migrations', message: 'Atlas applied 2 migrations successfully' },
  { id: '4', timestamp: '2026-07-03 13:58:54', type: 'warning', module: 'OCR Service',message: 'Retry limit reached for OCR processing on document_2234.pdf' },
  { id: '5', timestamp: '2026-07-02 22:15:00', type: 'info',    module: 'Backup',     message: 'Daily database backup saved to Amazon S3' },
  { id: '6', timestamp: '2026-07-02 11:05:44', type: 'success', module: 'Billing',    message: 'Payout of NPR 4,520.00 processed for owner: Horizon Rentals' },
  { id: '7', timestamp: '2026-07-01 09:12:15', type: 'error',   module: 'API',        message: 'Database connection failed due to pool timeout (Resolved)' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Mock revenue chart data
// ─────────────────────────────────────────────────────────────────────────────

export const MOCK_REVENUE_DATA: RevenueDataPoint[] = [
  { month: 'Jan', value: 12400, percent: 35 },
  { month: 'Feb', value: 18200, percent: 50 },
  { month: 'Mar', value: 15600, percent: 43 },
  { month: 'Apr', value: 24800, percent: 68 },
  { month: 'May', value: 29500, percent: 81 },
  { month: 'Jun', value: 36400, percent: 100 },
];
