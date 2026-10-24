package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrBusinessDetailIDRequired    = errorz.ErrBadRequest.Wrap("business detail id is required")
	ErrBusinessDetailDoesNotExist  = errorz.ErrNotFound.Wrap("business detail does not exist")
	ErrInvalidBusinessDetailID     = errorz.ErrBadRequest.Wrap("invalid business detail id")
	ErrBusinessDetailAlreadyExists = errorz.ErrAlreadyExists.Wrap("business detail already exists")
	ErrBusinessDetailIncomplete    = errorz.ErrBadRequest.Wrap("business detail is incomplete")
	ErrKYCAlreadyApproved          = errorz.ErrBadRequest.Wrap("KYC has already been approved")
	ErrKYCInPending                = errorz.ErrBadRequest.Wrap("KYC is in pending status")
)

var ErrBusinessDetail = map[error]bool{
	ErrBusinessDetailDoesNotExist:  true,
	ErrBusinessDetailAlreadyExists: true,
}
