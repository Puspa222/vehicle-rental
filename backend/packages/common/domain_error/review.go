package domainerror

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

var (
	ErrReviewNotFound      = errorz.ErrNotFound.Wrap("Review not found.")
	ErrReviewAlreadyExists = errorz.ErrAlreadyExists.Wrap("Review already exists.")
	ErrBookingNotCompleted = errorz.ErrForbidden.Wrap("You can only review businesses after completing a booking.")
	ErrReviewOwnerMismatch = errorz.ErrForbidden.Wrap("You can only modify your own reviews.")
)

var ErrReview = map[error]bool{
	ErrReviewNotFound:      true,
	ErrReviewAlreadyExists: true,
	ErrBookingNotCompleted: true,
	ErrReviewOwnerMismatch: true,
}
