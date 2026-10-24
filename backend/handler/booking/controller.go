package booking

import (
	"context"
	"strconv"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	bookingservice "github.com/Puspa222/vehicle-rental/backend/service/booking"
	"github.com/Puspa222/vehicle-rental/backend/service/notification"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
)

type Controller struct {
	logger              framework.Logger
	service             *bookingservice.Service
	notificationService *notification.Service
	userService         *user.Service
}

func NewController(
	logger framework.Logger,
	service *bookingservice.Service,
	notificationService *notification.Service,
	userService *user.Service,
) *Controller {
	return &Controller{
		logger,
		service,
		notificationService,
		userService,
	}
}

func (c *Controller) HandleCreateBooking(
	ctx context.Context,
	input *common.Request[BookingCreateDTO],
) (*common.Response[BookingCreateResponseDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	booking, pidx, paymentURL, err := c.service.CreateBooking(
		ctx,
		input.Body.ToModel(),
		userID,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[BookingCreateResponseDTO]{
		Body: BookingCreateResponseDTO{
			Booking:    bookingBase(booking),
			PIDX:       pidx,
			PaymentURL: paymentURL,
		},
	}, nil
}

func (c *Controller) HandleVerifyPayment(
	ctx context.Context,
	input *common.Request[PaymentVerifyDTO],
) (*common.Response[PaymentVerifyResponseDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	booking, paymentStatus, err := c.service.VerifyPayment(
		ctx,
		input.Body.PIDX,
		userID,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	// Only send confirmation notifications for successful payments
	if paymentStatus == framework.PaymentStatusCompleted {
		go func() {
			if err := c.notificationService.
				SendBookingConfirmedToOwner(
					ctx,
					booking.Business.Owner.User.Email,
					booking.User.FullName,
					booking.Vehicle.Company,
					strconv.Itoa(booking.BookedVehicleQuantity),
					booking.PickUpDate,
					booking.ReturnDate,
					float64((booking.BookedVehicleQuantity)*(booking.Vehicle.Amount)),
				); err != nil {
				c.logger.Errorf("error: SendBookingConfirmation err::%s", err.Error())
			}
		}()

		go func() {
			if err := c.notificationService.SendBookingConfirmedToUser(
				ctx,
				booking.User.Email,
				booking.Business.BusinessName,
				booking.Vehicle.Company,
				strconv.Itoa(booking.BookedVehicleQuantity),
				booking.PickUpDate,
				booking.ReturnDate,
			); err != nil {
				c.logger.Errorf("error: SendBookingConfirmation err::%s", err.Error())
			}
		}()
	}

	return &common.Response[PaymentVerifyResponseDTO]{
		Body: PaymentVerifyResponseDTO{
			Message:       "Payment status processed successfully",
			PaymentStatus: paymentStatus,
			BookingStatus: booking.BookingStatus,
			Booking:       bookingBase(booking),
		},
	}, nil
}

func (c *Controller) HandleGetBookingByID(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[any], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	role := common.GetUserRoleFromContext(ctx)

	booking, err := c.service.GetBookingByID(
		ctx,
		input.ID,
		userID,
		role,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	var body any

	switch role {
	case framework.RoleCustomer:
		body = NewCustomerBookingDTO(booking)

	case framework.RoleBusinessOwner:
		body = NewBusinessBookingDTO(booking)

	case framework.RoleAdmin:
		body = NewAdminBookingDTO(booking)

	default:
		body = bookingBase(booking)
	}

	return &common.Response[any]{
		Body: body,
	}, nil
}

func (c *Controller) HandleMyBookings(
	ctx context.Context,
	input *BookingFilterDTO,
) (*common.Response[common.PaginatedResult[CustomerBookingDTO]], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, err := c.service.FilterCustomerBookings(
		ctx,
		userID,
		input.GetPage(),
		input.GetLimit(),
		utils.SafeDeref(input.ToModel()),
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	items := make([]CustomerBookingDTO, 0, len(result.Items))

	for _, booking := range result.Items {
		items = append(items, NewCustomerBookingDTO(&booking))
	}

	return &common.Response[common.PaginatedResult[CustomerBookingDTO]]{
		Body: common.PaginatedResult[CustomerBookingDTO]{
			Total:   result.Total,
			Items:   items,
			HasNext: result.HasNext,
		},
	}, nil
}

func (c *Controller) HandleBusinessBookings(
	ctx context.Context,
	input *BookingFilterDTO,
) (*common.Response[common.PaginatedResult[BusinessBookingDTO]], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, err := c.service.FilterBusinessBookings(
		ctx,
		userID,
		input.GetPage(),
		input.GetLimit(),
		utils.SafeDeref(input.ToModel()),
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	items := make([]BusinessBookingDTO, 0, len(result.Items))

	for _, booking := range result.Items {
		items = append(items, NewBusinessBookingDTO(&booking))
	}

	return &common.Response[common.PaginatedResult[BusinessBookingDTO]]{
		Body: common.PaginatedResult[BusinessBookingDTO]{
			Total:   result.Total,
			Items:   items,
			HasNext: result.HasNext,
		},
	}, nil
}

func (c *Controller) HandleAdminBookings(
	ctx context.Context,
	input *BookingFilterDTO,
) (*common.Response[common.PaginatedResult[AdminBookingDTO]], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, err := c.service.FilterAdminBookings(
		ctx,
		input.GetPage(),
		input.GetLimit(),
		utils.SafeDeref(input.ToModel()),
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	items := make([]AdminBookingDTO, 0, len(result.Items))

	for _, booking := range result.Items {
		items = append(items, NewAdminBookingDTO(&booking))
	}

	return &common.Response[common.PaginatedResult[AdminBookingDTO]]{
		Body: common.PaginatedResult[AdminBookingDTO]{
			Total:   result.Total,
			Items:   items,
			HasNext: result.HasNext,
		},
	}, nil
}

func (c *Controller) HandleCustomerBookingSummary(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[models.BookingSummaryDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, err := c.service.CustomerBookingSummary(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[models.BookingSummaryDTO]{
		Body: *result,
	}, nil
}

func (c *Controller) HandleBusinessBookingSummary(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[models.BookingSummaryDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, err := c.service.BusinessBookingSummary(
		ctx,
		userID,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[models.BookingSummaryDTO]{
		Body: *result,
	}, nil
}

func (c *Controller) HandleAdminBookingSummary(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[models.BookingSummaryDTO], error) {

	result, err := c.service.AdminBookingSummary(ctx)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[models.BookingSummaryDTO]{
		Body: *result,
	}, nil
}

func (c *Controller) HandleUpdateBookingStatus(
	ctx context.Context,
	input *common.RequestWithIDPath[BookingStatusUpdateDTO],
) (*common.Response[BusinessBookingDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	if err := input.Body.Validate(); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	booking, err := c.service.UpdateBookingStatus(
		ctx,
		userID,
		input.ID,
		input.Body.BookingStatus,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if input.Body.BookingStatus == framework.BookingStatusCompleted {
		go func() {
			if err := c.notificationService.SendRideCompletedNotice(
				ctx,
				booking.User.Email,
				booking.ID,
			); err != nil {
				c.logger.Errorf("error: SendRideCompletedNotice err::%s", err.Error())
			}
		}()
	}

	return &common.Response[BusinessBookingDTO]{
		Body: NewBusinessBookingDTO(booking),
	}, nil
}
