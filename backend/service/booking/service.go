package booking

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"

	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
)

type Service struct {
	repo         *repository.BookingRepository
	vehicleRepo  *repository.VehicleRepository
	businessRepo *repository.BusinessDetailRepository
	logger       framework.Logger
}

func NewService(
	repo *repository.BookingRepository,
	vehicleRepo *repository.VehicleRepository,
	businessRepo *repository.BusinessDetailRepository,
	logger framework.Logger,
) *Service {
	return &Service{
		repo,
		vehicleRepo,
		businessRepo,
		logger,
	}
}

func (s *Service) CreateBooking(
	ctx context.Context,
	booking *models.Booking,
	userID string,
) (*models.Booking, error) {

	vehicle, err := s.vehicleRepo.GetVehicleByID(ctx, booking.VehicleID)
	if err != nil {
		return nil, err
	}
	if vehicle.BusinessID == nil {
		return nil, domainerror.ErrBusinessDetailDoesNotExist
	}
	if booking.BookedVehicleQuantity <= 0 {
		return nil, domainerror.ErrInvalidInput
	}
	if vehicle.AvailableNumber < booking.BookedVehicleQuantity {
		return nil, domainerror.ErrRequestedVehicleNumberUnavailable
	}
	booking.UserID = userID
	booking.BusinessID = *vehicle.BusinessID

	err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {

		// Use same DB transaction for vehicle update
		vehicleRepo := s.vehicleRepo.WithTx(bookingRepo.GetDB())

		vehicle.AvailableNumber = vehicle.AvailableNumber - booking.BookedVehicleQuantity

		_, err := vehicleRepo.UpdateVehicle(
			ctx,
			vehicle,
		)

		if err != nil {
			return err
		}
		createdBooking, err := bookingRepo.CreateBooking(
			ctx,
			booking,
		)
		if err != nil {
			return err
		}
		booking = createdBooking
		return nil
	})

	if err != nil {
		return nil, err
	}

	return booking, nil
}

func (s *Service) GetBookingByID(
	ctx context.Context,
	bookingID string,
	userID string,
	role string,
) (*models.Booking, error) {

	booking, err := s.repo.GetBookingByID(ctx, bookingID)
	if err != nil {
		return nil, err
	}

	switch role {

	case framework.RoleCustomer:

		if booking.UserID != userID {
			return nil, domainerror.ErrForbidden
		}

	case framework.RoleBusinessOwner:

		business, err := s.businessRepo.FindBusinessDetailByUserID(ctx, userID)
		if err != nil {
			return nil, err
		}

		if booking.BusinessID != business.ID {
			return nil, domainerror.ErrForbidden
		}

	case framework.RoleAdmin:
		// allowed

	default:
		return nil, domainerror.ErrForbidden
	}

	return booking, nil
}

func (s *Service) FilterCustomerBookings(
	ctx context.Context,
	userID string,
	page int,
	limit int,
	filter models.FilterBooking,
) (*common.PaginatedResult[models.Booking], error) {

	filter.UserID = userID
	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}

	return s.repo.FilterBooking(
		ctx,
		pagination,
		filter,
	)
}

func (s *Service) FilterBusinessBookings(
	ctx context.Context,
	userID string,
	page int,
	limit int,
	filter models.FilterBooking,
) (*common.PaginatedResult[models.Booking], error) {

	business, err := s.businessRepo.FindBusinessDetailByUserID(
		ctx,
		userID,
	)
	if err != nil {
		return nil, err
	}

	filter.BusinessID = business.ID
	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}

	return s.repo.FilterBooking(
		ctx,
		pagination,
		filter,
	)
}

func (s *Service) FilterAdminBookings(
	ctx context.Context,
	page int,
	limit int,
	filter models.FilterBooking,
) (*common.PaginatedResult[models.Booking], error) {

	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}

	return s.repo.FilterBooking(
		ctx,
		pagination,
		filter,
	)
}

func (s *Service) CustomerBookingSummary(
	ctx context.Context,
	userID string,
) (*models.BookingSummaryDTO, error) {

	filter := models.FilterBooking{
		UserID: userID,
	}

	return s.repo.GetBookingSummary(ctx, filter)
}

func (s *Service) BusinessBookingSummary(
	ctx context.Context,
	userID string,
) (*models.BookingSummaryDTO, error) {

	business, err := s.businessRepo.FindBusinessDetailByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	filter := models.FilterBooking{
		BusinessID: business.ID,
	}

	return s.repo.GetBookingSummary(ctx, filter)
}

func (s *Service) AdminBookingSummary(
	ctx context.Context,
) (*models.BookingSummaryDTO, error) {

	return s.repo.GetBookingSummary(ctx, models.FilterBooking{})
}

func (s *Service) UpdateBookingStatus(
	ctx context.Context,
	userID string,
	bookingID string,
	status string,
) (*models.Booking, error) {

	booking, err := s.GetBookingByID(
		ctx,
		bookingID,
		userID,
		framework.RoleBusinessOwner,
	)
	if err != nil {
		return nil, err
	}

	// if err := validateBookingStatusTransition(
	// 	booking.BookingStatus,
	// 	status,
	// ); err != nil {
	// 	return nil, err
	// }

	err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {

		if status == framework.BookingStatusCompleted || status == framework.BookingStatusCancelled {

			vehicleRepo := s.vehicleRepo.WithTx(bookingRepo.GetDB())

			vehicle, err := vehicleRepo.GetVehicleByID(
				ctx,
				booking.VehicleID,
			)
			if err != nil {
				return err
			}
			if status == framework.BookingStatusCancelled {
				vehicle.AvailableNumber -= booking.BookedVehicleQuantity
			} else {
				vehicle.AvailableNumber += booking.BookedVehicleQuantity
			}

			if _, err := vehicleRepo.UpdateVehicle(
				ctx,
				vehicle,
			); err != nil {
				return err
			}
		}

		return bookingRepo.UpdateBookingStatus(
			ctx,
			booking.ID,
			status,
		)
	})

	if err != nil {
		return nil, err
	}

	booking.BookingStatus = status

	return booking, nil
}

// func validateBookingStatusTransition(
// 	current string,
// 	next string,
// ) error {

// 	switch current {

// 	case framework.BookingStatusBooked:
// 		if next != framework.BookingStatusPickedUp {
// 			return domainerror.ErrInvalidBookingStatusTransition
// 		}

// 	case framework.BookingStatusPickedUp:
// 		if next != framework.BookingStatusCompleted {
// 			return domainerror.ErrInvalidBookingStatusTransition
// 		}

// 	case framework.BookingStatusCompleted:
// 		return domainerror.ErrBookingAlreadyCompleted
// 	}

// 	return nil
// }
