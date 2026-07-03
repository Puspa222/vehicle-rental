package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrUserIDRequired            = errorz.ErrBadRequest.Wrap("user id is required")
	ErrUserDoesNotExist          = errorz.ErrNotFound.Wrap("user does not exist")
	ErrInvalidUserID             = errorz.ErrBadRequest.Wrap("invalid user id")
	ErrUserAlreadyExist          = errorz.ErrAlreadyExists.Wrap("user already exists")
	ErrSignupInitRequestNotFound = errorz.ErrNotFound.Wrap("signup init request not found")
)

var ErrUser = map[error]bool{
	ErrUserDoesNotExist: true,
	ErrUserAlreadyExist: true,
}
