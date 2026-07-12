package domainerror

import (
	"errors"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrInternal     = errors.New("internal server error")
	ErrInvalidInput = errorz.ErrBadRequest.Wrap("input is invalid")
	ErrUnauthorized = errorz.ErrUnauthorized.Wrap("unauthorized access")
	ErrForbidden    = errorz.ErrForbidden.Wrap("forbidden")
)
