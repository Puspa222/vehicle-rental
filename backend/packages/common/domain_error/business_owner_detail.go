package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrBusinessOwnerDetailIDRequired    = errorz.ErrBadRequest.Wrap("business owner detail id is required")
	ErrBusinessOwnerDetailDoesNotExist  = errorz.ErrNotFound.Wrap("business owner detail does not exist")
	ErrInvalidBusinessOwnerDetailID     = errorz.ErrBadRequest.Wrap("invalid business owner detail id")
	ErrBusinessOwnerDetailAlreadyExists = errorz.ErrAlreadyExists.Wrap("business owner detail already exists")
	ErrBusinessOwnerDetailIncomplete    = errorz.ErrBadRequest.Wrap("business owner detail is incomplete")
	ErrBusinessOwnerDetailNotVerified   = errorz.ErrForbidden.Wrap("business owner detail is not verified")
)

var ErrBusinessOwnerDetail = map[error]bool{
	ErrBusinessOwnerDetailDoesNotExist:  true,
	ErrBusinessOwnerDetailAlreadyExists: true,
}
