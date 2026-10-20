package booking

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/khalti"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo         *repository.BookingRepository
	vehicleRepo  *repository.VehicleRepository
	businessRepo *repository.BusinessDetailRepository
	paymentRepo  *repository.PaymentRepository
	khaltiClient *khalti.Client
	logger       framework.Logger
	userRepo     *repository.UserRepository
	env          *framework.Env
}

func NewService(
	repo *repository.BookingRepository,
	vehicleRepo *repository.VehicleRepository,
	businessRepo *repository.BusinessDetailRepository,
	paymentRepo *repository.PaymentRepository,
	khaltiClient *khalti.Client,
	logger framework.Logger,
	userRepo *repository.UserRepository,
	env *framework.Env,
) *Service {
	return &Service{
		repo:         repo,
		vehicleRepo:  vehicleRepo,
		businessRepo: businessRepo,
		paymentRepo:  paymentRepo,
		khaltiClient: khaltiClient,
		logger:       logger,
		userRepo:     userRepo,
		env:          env,
	}
}

func (s *Service) CreateBooking(
	ctx context.Context,
	booking *models.Booking,
	userID string,
) (*models.Booking, string, string, error) {
	user, err := s.userRepo.FindUserByID(ctx, userID)
	if err != nil {
		return nil, "", "", err
	}
	if user == nil {
		return nil, "", "", domainerror.ErrUserDoesNotExist
	}

	vehicle, err := s.vehicleRepo.GetVehicleByID(ctx, booking.VehicleID)
	if err != nil {
		return nil, "", "", err
	}
	if vehicle.BusinessID == nil {
		return nil, "", "", domainerror.ErrBusinessDetailDoesNotExist
	}
	if booking.BookedVehicleQuantity <= 0 {
		return nil, "", "", domainerror.ErrInvalidInput
	}
	if vehicle.AvailableNumber < booking.BookedVehicleQuantity {
		return nil, "", "", domainerror.ErrRequestedVehicleNumberUnavailable
	}

	booking.UserID = userID
	booking.BusinessID = *vehicle.BusinessID
	booking.PricingType = vehicle.PricingType
	booking.PricePerUnit = float64(vehicle.Amount)
	booking.TotalCost = float64(vehicle.Amount) * float64(booking.RentalDuration) * float64(booking.BookedVehicleQuantity)
	booking.BookingStatus = framework.BookingStatusPending
	booking.PaymentStatus = framework.PaymentStatusUnpaid

	var createdBooking *models.Booking

	err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {
		// Note: Vehicle availability is checked above, but stock is NOT decremented here.
		// Stock will be decremented only upon successful payment verification in VerifyPayment.
		resBooking, err := bookingRepo.CreateBooking(ctx, booking)
		if err != nil {
			return err
		}
		createdBooking = resBooking
		return nil
	})

	if err != nil {
		return nil, "", "", err
	}

	// Calculate Amount in Paisa (1 NPR = 100 Paisa)
	amountPaisa := int64(createdBooking.TotalCost * 100)

	khaltiReq := khalti.InitiateRequest{
		WebsiteURL:      "http://localhost:3000/customer/bookings",
		ReturnURL:       s.env.ReturnURL,
		Amount:          amountPaisa,
		PurchaseOrderID: createdBooking.ID,
		PurchaseOrderNm: "Sarathi Vehicle Rental",
		CustomerInfo: khalti.CustomerInfo{
			Name:  user.FullName,
			Email: user.Email,
		},
	}

	initiateResp, err := s.khaltiClient.InitiatePayment(ctx, khaltiReq)
	if err != nil {
		s.logger.Error("Khalti Initiate Payment failed: ", err)
		return nil, "", "", err
	}

	payment := &models.Payment{
		BookingID:      createdBooking.ID,
		UserID:         userID,
		PIDX:           initiateResp.PIDX,
		AmountPaisa:    amountPaisa,
		PaymentGateway: "KHALTI",
		PaymentStatus:  framework.PaymentStatusInitiated,
		PaymentURL:     initiateResp.PaymentURL,
	}

	if _, err := s.paymentRepo.CreatePayment(ctx, payment); err != nil {
		return nil, "", "", err
	}

	return createdBooking, initiateResp.PIDX, initiateResp.PaymentURL, nil
}

func (s *Service) VerifyPayment(
	ctx context.Context,
	pidx string,
	userID string,
) (*models.Booking, string, error) {

	payment, err := s.paymentRepo.GetPaymentByPIDX(ctx, pidx)
	if err != nil {
		return nil, "", err
	}

	if payment.UserID != userID {
		return nil, "", domainerror.ErrForbidden
	}

	// Idempotency check: Return immediately if already processed
	if payment.PaymentStatus == framework.PaymentStatusCompleted ||
		payment.PaymentStatus == framework.PaymentStatusPaid {
		booking, err := s.repo.GetBookingByID(ctx, payment.BookingID)
		return booking, payment.PaymentStatus, err
	}

	lookupResp, err := s.khaltiClient.LookupPayment(ctx, pidx)
	if err != nil {
		return nil, "", err
	}

	booking, err := s.repo.GetBookingByID(ctx, payment.BookingID)
	if err != nil {
		return nil, "", err
	}

	err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {
		paymentRepo := s.paymentRepo.WithTx(bookingRepo.GetDB())
		vehicleRepo := s.vehicleRepo.WithTx(bookingRepo.GetDB())

		if lookupResp.Status == "Completed" {
			// Verify vehicle availability before finalizing booking
			vehicle, err := vehicleRepo.GetVehicleByIDForUpdate(ctx, booking.VehicleID)
			if err != nil {
				return err
			}
			if vehicle.AvailableNumber < booking.BookedVehicleQuantity {
				_ = paymentRepo.UpdatePaymentStatus(ctx, pidx, framework.PaymentStatusFailed, lookupResp.TransactionID)
				_ = bookingRepo.UpdateBookingStatus(ctx, booking.ID, framework.BookingStatusCancelled)
				_ = bookingRepo.UpdatePaymentStatus(ctx, booking.ID, framework.PaymentStatusFailed)

				booking.BookingStatus = framework.BookingStatusCancelled
				booking.PaymentStatus = framework.PaymentStatusFailed

				return domainerror.ErrRequestedVehicleNumberUnavailable
			}

			// Decrement vehicle stock now that payment is confirmed
			vehicle.AvailableNumber -= booking.BookedVehicleQuantity
			if _, err := vehicleRepo.UpdateVehicle(ctx, vehicle); err != nil {
				return err
			}

			if err := paymentRepo.UpdatePaymentStatus(ctx, pidx, framework.PaymentStatusCompleted, lookupResp.TransactionID); err != nil {
				return err
			}

			if err := bookingRepo.UpdateBookingStatus(ctx, booking.ID, framework.BookingStatusBooked); err != nil {
				return err
			}

			if err := bookingRepo.UpdatePaymentStatus(ctx, booking.ID, framework.PaymentStatusPaid); err != nil {
				return err
			}

			booking.BookingStatus = framework.BookingStatusBooked
			booking.PaymentStatus = framework.PaymentStatusPaid

			return nil
		} else {
			// Status: User canceled, Expired, or Failed
			if err := paymentRepo.UpdatePaymentStatus(ctx, pidx, framework.PaymentStatusFailed, lookupResp.TransactionID); err != nil {
				return err
			}

			if err := bookingRepo.UpdateBookingStatus(ctx, booking.ID, framework.BookingStatusCancelled); err != nil {
				return err
			}

			if err := bookingRepo.UpdatePaymentStatus(ctx, booking.ID, framework.PaymentStatusFailed); err != nil {
				return err
			}

			booking.BookingStatus = framework.BookingStatusCancelled
			booking.PaymentStatus = framework.PaymentStatusFailed

			return nil
		}
	})

	if err != nil {
		return nil, "", err
	}

	// Normalize Khalti's mixed-case status ("Completed") to our own constants
	var normalizedStatus string
	if lookupResp.Status == "Completed" {
		normalizedStatus = framework.PaymentStatusCompleted
	} else {
		normalizedStatus = framework.PaymentStatusFailed
	}

	return booking, normalizedStatus, nil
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
	if booking.BookingStatus == framework.BookingStatusCompleted && status == framework.BookingStatusCompleted {
		return nil, domainerror.ErrBookingAlreadyCompleted
	}

	// if err := validateBookingStatusTransition(
	// 	booking.BookingStatus,
	// 	status,
	// ); err != nil {
	// 	return nil, err
	// }

	err = s.repo.Transaction(ctx, func(bookingRepo *repository.BookingRepository) error {

		if (status == framework.BookingStatusCompleted || status == framework.BookingStatusCancelled) &&
			booking.BookingStatus != framework.BookingStatusCompleted && booking.BookingStatus != framework.BookingStatusCancelled {

			vehicleRepo := s.vehicleRepo.WithTx(bookingRepo.GetDB())

			vehicle, err := vehicleRepo.GetVehicleByID(
				ctx,
				booking.VehicleID,
			)
			if err != nil {
				return err
			}

			vehicle.AvailableNumber += booking.BookedVehicleQuantity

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
