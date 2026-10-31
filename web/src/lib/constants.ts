// ── Resources ───────────────────────────────────────────────────────────────

export const ResourceAuth = 'auth';
export const ResourceVehicle = 'vehicle';
export const ResourceBooking = 'booking';
export const ResourceKYC = 'kyc';
export const ResourceUser = 'user';

export const RESOURCES = {
  AUTH: ResourceAuth,
  VEHICLE: ResourceVehicle,
  BOOKING: ResourceBooking,
  KYC: ResourceKYC,
  USER: ResourceUser,
} as const;

export type Resource = (typeof RESOURCES)[keyof typeof RESOURCES];

// ── Actions ─────────────────────────────────────────────────────────────────

export const ActionCreate = 'create';
export const ActionRead = 'read';
export const ActionUpdate = 'update';
export const ActionDelete = 'delete';
export const ActionApprove = 'approve';
export const ActionReject = 'reject';
export const ActionLogin = 'login';
export const ActionLogout = 'logout';

export const ACTIONS = {
  CREATE: ActionCreate,
  READ: ActionRead,
  UPDATE: ActionUpdate,
  DELETE: ActionDelete,
  APPROVE: ActionApprove,
  REJECT: ActionReject,
  LOGIN: ActionLogin,
  LOGOUT: ActionLogout,
} as const;

export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];

// ── Roles ───────────────────────────────────────────────────────────────────

export const RoleAdmin = 'ADMIN';
export const RoleBusinessOwner = 'BUSINESS_OWNER';
export const RoleCustomer = 'CUSTOMER';

export const ROLES = {
  ADMIN: RoleAdmin,
  BUSINESS_OWNER: RoleBusinessOwner,
  CUSTOMER: RoleCustomer,
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// ── KYC Statuses ────────────────────────────────────────────────────────────

export const KYCStatusPending = 'PENDING';
export const KYCStatusApproved = 'APPROVED';
export const KYCStatusRejected = 'REJECTED';
export const KYCStatusReSubmitted = 'RESUBMITTED';

export const KYC_STATUS = {
  PENDING: KYCStatusPending,
  APPROVED: KYCStatusApproved,
  REJECTED: KYCStatusRejected,
  RESUBMITTED: KYCStatusReSubmitted,
} as const;

export type KycStatus = (typeof KYC_STATUS)[keyof typeof KYC_STATUS];

// ── Booking Statuses ────────────────────────────────────────────────────────

export const BookingStatusPending = 'PENDING';
export const BookingStatusBooked = 'BOOKED';
export const BookingStatusCompleted = 'COMPLETED';
export const BookingStatusCancelled = 'CANCELED';
export const BookingStatusPickedUp = 'PICKED_UP';

export const BOOKING_STATUS = {
  PENDING: BookingStatusPending,
  BOOKED: BookingStatusBooked,
  COMPLETED: BookingStatusCompleted,
  CANCELED: BookingStatusCancelled,
  PICKED_UP: BookingStatusPickedUp,
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

// ── Payment Statuses ────────────────────────────────────────────────────────

export const PaymentStatusInitiated = 'INITIATED';
export const PaymentStatusUnpaid = 'UNPAID';
export const PaymentStatusPaid = 'PAID';
export const PaymentStatusCompleted = 'COMPLETED';
export const PaymentStatusFailed = 'FAILED';
export const PaymentStatusRefunded = 'REFUNDED';
export const PaymentStatusPending = 'PENDING';

export const PAYMENT_STATUS = {
  INITIATED: PaymentStatusInitiated,
  UNPAID: PaymentStatusUnpaid,
  PAID: PaymentStatusPaid,
  COMPLETED: PaymentStatusCompleted,
  FAILED: PaymentStatusFailed,
  REFUNDED: PaymentStatusRefunded,
  PENDING: PaymentStatusPending,
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

// ── Rate Limiting Headers ───────────────────────────────────────────────────

export const RateLimitLimitHeader = 'x-ratelimit-limit';
export const RateLimitRemainingHeader = 'x-ratelimit-remaining';
export const RateLimitResetHeader = 'x-ratelimit-reset';

// ── Vehicle Catalog Constants ───────────────────────────────────────────────

export const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Bicycle', 'Scooter', 'Jeep'] as const;
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'] as const;
export const PRICING_TYPES = ['Hourly', 'Daily', 'Weekly', 'Monthly'] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];
export type FuelType = (typeof FUEL_TYPES)[number];
export type PricingType = (typeof PRICING_TYPES)[number];

// ── Boolean Enum ────────────────────────────────────────────────────────────

export const BoolEnumTrue = 'TRUE';
export const BoolEnumFalse = 'FALSE';
export const BoolEnumNone = 'NONE';

export const BOOL_ENUM = {
  TRUE: BoolEnumTrue,
  FALSE: BoolEnumFalse,
  NONE: BoolEnumNone,
} as const;

export type BoolEnum = (typeof BOOL_ENUM)[keyof typeof BOOL_ENUM];

// ── Sort Order ──────────────────────────────────────────────────────────────

export const SortOrderAsc = 'asc';
export const SortOrderDesc = 'desc';

export const SORT_ORDER = {
  ASC: SortOrderAsc,
  DESC: SortOrderDesc,
} as const;

export type SortOrder = (typeof SORT_ORDER)[keyof typeof SORT_ORDER];

// ── Currency & Formatting Defaults ──────────────────────────────────────────

export const DEFAULT_CURRENCY = 'Rs.';
export const DEFAULT_LOCALE = 'en-IN';
export const DEFAULT_DATE_LOCALE = 'en-US';


