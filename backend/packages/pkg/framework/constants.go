package framework

const (
	ResourceAuth    = "auth"
	ResourceVehicle = "vehicle"
	ResourceBooking = "booking"
	ResourceKYC     = "kyc"
	ResourceUser    = "user"
)

const (
	ActionCreate  = "create"
	ActionRead    = "read"
	ActionUpdate  = "update"
	ActionDelete  = "delete"
	ActionApprove = "approve"
	ActionReject  = "reject"

	ActionLogin  = "login"
	ActionLogout = "logout"
)

const (
	RoleAdmin         = "ADMIN"
	RoleBusinessOwner = "BUSINESS_OWNER"
	RoleCustomer      = "CUSTOMER"
)

const (
	KYCStatusPending  = "PENDING"
	KYCStatusApproved = "APPROVED"
	KYCStatusRejected = "REJECTED"
)

const (
	RateLimitLimitHeader     = "x-ratelimit-limit"
	RateLimitRemainingHeader = "x-ratelimit-remaining"
	RateLimitResetHeader     = "x-ratelimit-reset"
)

const (
	BookingStatusBooked    = "BOOKED"
	BookingStatusActive    = "ACTIVE"
	BookingStatusCompleted = "COMPLETED"
	BookingStatusCancelled = "CANCELLED"
	BookingStatusPickedUp  = "PICKED_UP"
)

const (
	PaymentStatusUnpaid = "UNPAID"
	PaymentStatusPaid   = "PAID"
)
