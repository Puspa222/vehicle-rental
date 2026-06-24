package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrUserDoesNotExist = errorz.ErrNotFound.Wrap("user does not exist")
	ErrInvalidUserID    = errorz.ErrBadRequest.Wrap("invalid user id")
	ErrUserAlreadyExist = errorz.ErrAlreadyExists.Wrap("user already exists")
	ErrSendingOTP       = errorz.ErrInternal.Wrap("error sending otp")
	ErrOTPExpired       = errorz.ErrBadRequest.Wrap("otp expired")
	ErrInvalidOTP       = errorz.ErrBadRequest.Wrap("otp does not match")
)

var ErrUser = map[error]bool{
	ErrUserDoesNotExist: true,
	ErrUserAlreadyExist: true,
}
