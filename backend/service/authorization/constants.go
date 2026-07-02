package authorization

const (
	ResourceAuth    = "auth"
	ResourceUser    = "user"
	ResourceVehicle = "vehicle"
	ResourceBooking = "booking"
	ResourceKYC     = "kyc"
)

const (
	ActionCreate = "create"
	ActionRead   = "read"
	ActionUpdate = "update"
	ActionDelete = "delete"

	ActionApprove = "approve"
	ActionReject  = "reject"

	ActionLogin  = "login"
	ActionLogout = "logout"
)
