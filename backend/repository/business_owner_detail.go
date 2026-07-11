package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type BusinessOwnerDetailRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewBusinessOwnerDetailRepository(
	logger framework.Logger,
	db *gorm.DB,
) *BusinessOwnerDetailRepository {
	return &BusinessOwnerDetailRepository{
		logger,
		db,
	}
}

func (r *BusinessOwnerDetailRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *BusinessOwnerDetailRepository) WithTx(tx *gorm.DB) *BusinessOwnerDetailRepository {
	return &BusinessOwnerDetailRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *BusinessOwnerDetailRepository) Transaction(ctx context.Context, fn func(repo *BusinessOwnerDetailRepository) error) error {
	tx := r.db.WithContext(ctx).Begin()
	if tx.Error != nil {
		return tx.Error
	}
	repo := r.WithTx(tx)
	err := fn(repo)
	if err != nil {
		tx.Rollback()
		return err
	}
	return tx.Commit().Error
}

func (r *BusinessOwnerDetailRepository) CreateBusinessOwnerDetail(ctx context.Context, businessOwner *models.BusinessOwnerDetail) (*models.BusinessOwnerDetail, error) {
	if err := r.db.
		WithContext(ctx).
		Create(businessOwner).
		Error; err != nil {
		r.logger.Error("[business_owner_detail] error: CreateBusinessOwnerDetail::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessOwnerDetail)
	}
	return businessOwner, nil
}

func (r *BusinessOwnerDetailRepository) FindBusinessOwnerDetailByUserID(ctx context.Context, userID string) (*models.BusinessOwnerDetail, error) {
	var businessOwner models.BusinessOwnerDetail
	if err := r.db.
		WithContext(ctx).
		Where("user_id = ?", userID).
		First(&businessOwner).Error; err != nil {
		r.logger.Error("[business_owner_detail] error: FindBusinessOwnerDetailByUserID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessOwnerDetail)
	}
	return &businessOwner, nil
}

func (r *BusinessOwnerDetailRepository) FindAllBusinessOwnerDetails(ctx context.Context) ([]*models.BusinessOwnerDetail, error) {
	var details []*models.BusinessOwnerDetail
	if err := r.db.
		WithContext(ctx).
		Find(&details).Error; err != nil {
		r.logger.Error("[business_owner_detail] error: FindAllBusinessOwnerDetails::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessOwnerDetail)
	}
	return details, nil
}

func (r *BusinessOwnerDetailRepository) UpdateBusinessOwnerDetail(ctx context.Context, businessOwner *models.BusinessOwnerDetail) (*models.BusinessOwnerDetail, error) {
	if err := r.db.
		WithContext(ctx).
		Where("id = ?", businessOwner.ID).
		Updates(businessOwner).
		Error; err != nil {
		r.logger.Error("[business_owner_detail] error: UpdateBusinessOwnerDetail::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessOwnerDetail)
	}
	return businessOwner, nil
}
