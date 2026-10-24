package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"

	"gorm.io/gorm"
)

type BookingRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewBookingRepository(
	logger framework.Logger,
	db *gorm.DB,
) *BookingRepository {

	return &BookingRepository{
		logger,
		db,
	}
}

func (r *BookingRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *BookingRepository) WithTx(
	tx *gorm.DB,
) *BookingRepository {

	return &BookingRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *BookingRepository) Transaction(
	ctx context.Context,
	fn func(repo *BookingRepository) error,
) error {

	tx := r.db.WithContext(ctx).Begin()
	if tx.Error != nil {
		return tx.Error
	}

	repo := r.WithTx(tx)

	if err := fn(repo); err != nil {
		tx.Rollback()
		return err
	}

	return tx.Commit().Error
}

func (r *BookingRepository) CreateBooking(
	ctx context.Context,
	booking *models.Booking,
) (*models.Booking, error) {

	if err := r.db.
		WithContext(ctx).
		Create(booking).
		Error; err != nil {
		r.logger.Error("[booking] error: CreateBooking::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}
	return booking, nil
}

func (r *BookingRepository) GetBookingByID(
	ctx context.Context,
	id string,
) (*models.Booking, error) {

	var booking models.Booking

	err := r.db.
		WithContext(ctx).
		Preload("User").
		Preload("Vehicle").
		Preload("Business").
		Preload("Business.Owner").
		Preload("Business.Owner.User").
		Where("id = ?", id).
		First(&booking).
		Error

	if err != nil {
		r.logger.Error("[booking] error: GetBookingByID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}

	return &booking, nil
}

func (r *BookingRepository) FilterBooking(
	ctx context.Context,
	pagination *common.Pagination,
	filter models.FilterBooking,
) (*common.PaginatedResult[models.Booking], error) {

	var bookings []models.Booking

	var total int64

	query := r.db.
		WithContext(ctx).
		Model(&models.Booking{}).
		Preload("Vehicle").
		Preload("Business").
		Preload("User")

	query, err := filter.GetQuery(query)

	if err != nil {
		r.logger.Error("[booking] error: FilterBooking::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}
	var sortOrder string

	err = query.
		Order(sortOrder).
		Limit(pagination.Limit).
		Offset(pagination.Page * pagination.Limit).
		Find(&bookings).
		Offset(-1).
		Limit(-1).
		Count(&total).
		Error

	if err != nil {
		r.logger.Error("[booking] error: FilterBooking::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}

	return &common.PaginatedResult[models.Booking]{
		Total:   total,
		Items:   bookings,
		HasNext: (int(total) - pagination.Limit*(pagination.Page+1)) > 0,
	}, nil
}

func (r *BookingRepository) GetBookingSummary(
	ctx context.Context,
	filter models.FilterBooking,
) (*models.BookingSummaryDTO, error) {

	query := r.db.
		WithContext(ctx).
		Model(&models.Booking{})

	query, err := filter.GetQuery(query)
	if err != nil {
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}

	var result models.BookingSummaryDTO

	if err := query.
		Select(`
			COUNT(*) FILTER (WHERE booking_status = ?) AS booked,
			COUNT(*) FILTER (WHERE booking_status = ?) AS picked_up,
			COUNT(*) FILTER (WHERE booking_status = ?) AS completed,
			COUNT(*) AS total
		`,
			framework.BookingStatusBooked,
			framework.BookingStatusPickedUp,
			framework.BookingStatusCompleted,
		).
		Scan(&result).Error; err != nil {

		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}

	return &result, nil
}

func (r *BookingRepository) UpdateBookingStatus(
	ctx context.Context,
	bookingID string,
	status string,
) error {
	if err := r.db.
		WithContext(ctx).
		Model(&models.Booking{}).
		Where("id = ?", bookingID).
		Update("booking_status", status).
		Error; err != nil {
		r.logger.Error("[booking] error: UpdateBookingStatus::", err)
		return common.HandleDBError(err, domainerror.ErrBooking)
	}
	return nil
}

func (r *BookingRepository) UpdatePaymentStatus(
	ctx context.Context,
	bookingID string,
	paymentStatus string,
) error {
	if err := r.db.
		WithContext(ctx).
		Model(&models.Booking{}).
		Where("id = ?", bookingID).
		Update("payment_status", paymentStatus).
		Error; err != nil {
		r.logger.Error("[booking] error: UpdatePaymentStatus::", err)
		return common.HandleDBError(err, domainerror.ErrBooking)
	}
	return nil
}

func (r *BookingRepository) GetCompletedBookingByUserAndBusiness(
	ctx context.Context,
	userID string,
	businessID string,
) (*models.Booking, error) {
	var booking models.Booking
	err := r.db.
		WithContext(ctx).
		Where("user_id = ? AND business_id = ? AND booking_status = ?", userID, businessID, framework.BookingStatusCompleted).
		First(&booking).
		Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		r.logger.Error("[booking] error: GetCompletedBookingByUserAndBusiness::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}
	return &booking, nil
}
