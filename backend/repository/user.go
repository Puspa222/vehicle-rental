package repository

import (
	"context"
	"errors"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type UserRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewUserRepository(
	logger framework.Logger,
	db *gorm.DB,
) *UserRepository {
	return &UserRepository{
		logger,
		db,
	}
}

func (r *UserRepository) CreateUser(ctx context.Context, user *models.User) (*models.User, error) {
	if err := r.db.WithContext(ctx).Create(user).Error; err != nil {
		r.logger.Error("[user] error: CreateUser::", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return user, nil
}

func (r *UserRepository) FindUserByEmail(ctx context.Context, email string) (*models.User, error) {
	var u models.User
	err := r.db.WithContext(ctx).
		Where("email = ?", email).
		Omit("password", "deleted_at").
		First(&u).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		r.logger.Error("[user] error: FindUserByEmailORUsername:: ", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return &u, nil
}

func (r *UserRepository) CreateSignupPending(ctx context.Context, s *models.SignUpPending) error {
	if err := r.db.WithContext(ctx).Create(s).Error; err != nil {
		r.logger.Error("[user] error: CreateSignupPending::", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}
func (r *UserRepository) UpdateSignupPending(ctx context.Context, s *models.SignUpPending) error {
	if err := r.db.WithContext(ctx).Save(&s).Error; err != nil {
		r.logger.Error("[user] error: UpdateSignupPending:: ", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) DeleteSignupPending(ctx context.Context, id string) error {
	if err := r.db.Where("id = ?", id).Delete(&models.SignUpPending{}).Error; err != nil {
		r.logger.Error("[user] error: DeleteSignupPending:: ", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) GetSignupPendingRequest(ctx context.Context, email string) (*models.SignUpPending, error) {
	var s models.SignUpPending
	if err := r.db.Where("email = ?", email).First(&s).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		r.logger.Error("[user] error: GetSignupPendingRequest::", err)
		return nil, errors.New("")
	}
	return &s, nil
}
