package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrBookingIDRequired = errorz.ErrBadRequest.Wrap(
		"booking id is required",
	)

	ErrBookingDoesNotExist = errorz.ErrNotFound.Wrap(
		"booking does not exist",
	)

	ErrInvalidBookingID = errorz.ErrBadRequest.Wrap(
		"invalid booking id",
	)

	ErrBookingAlreadyExists = errorz.ErrAlreadyExists.Wrap(
		"booking already exists",
	)

	ErrBookingNotAllowed = errorz.ErrForbidden.Wrap(
		"booking is not allowed",
	)

	ErrBookingCannotBeUpdated = errorz.ErrBadRequest.Wrap(
		"booking cannot be updated",
	)

	ErrInvalidBookingDate = errorz.ErrBadRequest.Wrap(
		"invalid booking date range",
	)

	ErrInvalidRentalDuration = errorz.ErrBadRequest.Wrap(
		"invalid rental duration",
	)

	ErrInvalidBookedVehicleQuantity = errorz.ErrBadRequest.Wrap(
		"invalid booked vehicle quantity",
	)
)

var ErrBooking = map[error]bool{
	ErrBookingDoesNotExist:  true,
	ErrBookingAlreadyExists: true,
}
