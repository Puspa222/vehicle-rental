package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"

	"gorm.io/gorm"
)

type PaymentRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewPaymentRepository(
	logger framework.Logger,
	db *gorm.DB,
) *PaymentRepository {
	return &PaymentRepository{
		logger: logger,
		db:     db,
	}
}

func (r *PaymentRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *PaymentRepository) WithTx(tx *gorm.DB) *PaymentRepository {
	return &PaymentRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *PaymentRepository) CreatePayment(ctx context.Context, payment *models.Payment) (*models.Payment, error) {
	if err := r.db.WithContext(ctx).Create(payment).Error; err != nil {
		r.logger.Error("[payment] error: CreatePayment::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}
	return payment, nil
}

func (r *PaymentRepository) GetPaymentByPIDX(ctx context.Context, pidx string) (*models.Payment, error) {
	var payment models.Payment
	err := r.db.
		WithContext(ctx).
		Preload("Booking").
		Preload("User").
		Where("pidx = ?", pidx).
		First(&payment).
		Error

	if err != nil {
		r.logger.Error("[payment] error: GetPaymentByPIDX::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBooking)
	}

	return &payment, nil
}

func (r *PaymentRepository) UpdatePaymentStatus(
	ctx context.Context,
	pidx string,
	status string,
	transactionID string,
) error {
	updates := map[string]interface{}{
		"payment_status": status,
	}
	if transactionID != "" {
		updates["transaction_id"] = transactionID
	}

	if err := r.db.
		WithContext(ctx).
		Model(&models.Payment{}).
		Where("pidx = ?", pidx).
		Updates(updates).
		Error; err != nil {
		r.logger.Error("[payment] error: UpdatePaymentStatus::", err)
		return common.HandleDBError(err, domainerror.ErrBooking)
	}

	return nil
}
