package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type AuthorizationRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewAuthorizationRepository(
	logger framework.Logger,
	db *gorm.DB,
) *AuthorizationRepository {
	return &AuthorizationRepository{
		logger: logger,
		db:     db,
	}
}

func (r *AuthorizationRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *AuthorizationRepository) WithTx(tx *gorm.DB) *AuthorizationRepository {
	return &AuthorizationRepository{
		logger: r.logger,
		db:     tx,
	}
}

func (r *AuthorizationRepository) Transaction(
	ctx context.Context,
	fn func(repo *AuthorizationRepository) error,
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

func (r *AuthorizationRepository) GetRolePermissions(
	ctx context.Context,
) ([]models.RolePermission, error) {

	var permissions []models.RolePermission
	if err := r.db.
		WithContext(ctx).
		Find(&permissions).Error; err != nil {
		r.logger.Error("[authorization] GetRolePermissions:", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return permissions, nil
}
