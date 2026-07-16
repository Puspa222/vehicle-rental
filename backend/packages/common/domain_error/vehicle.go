package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrVehicleIDRequired                 = errorz.ErrBadRequest.Wrap("vehicle id is required")
	ErrVehicleDoesNotExist               = errorz.ErrNotFound.Wrap("vehicle does not exist")
	ErrInvalidVehicleID                  = errorz.ErrBadRequest.Wrap("invalid vehicle id")
	ErrVehicleAlreadyExists              = errorz.ErrAlreadyExists.Wrap("vehicle already exists")
	ErrRequestedVehicleNumberUnavailable = errorz.ErrBadRequest.Wrap("reqested no. of vehicle is unavailable")
)

var ErrVehicle = map[error]bool{
	ErrVehicleDoesNotExist:  true,
	ErrVehicleAlreadyExists: true,
}
