package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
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

func (r *UserRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *UserRepository) WithTx(tx *gorm.DB) *UserRepository {
	return &UserRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *UserRepository) Transaction(ctx context.Context, fn func(repo *UserRepository) error) error {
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
		Omit("deleted_at").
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

func (r *UserRepository) FindUserByID(ctx context.Context, id string) (*models.User, error) {
	var u models.User
	err := r.db.WithContext(ctx).
		Where("id = ?", id).
		Omit("password", "deleted_at").
		First(&u).Error
	if err != nil {
		r.logger.Error("[user] error: FindUserByID:: ", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return &u, nil
}

func (r *UserRepository) FindAllUsers(ctx context.Context) ([]*models.User, error) {
	var users []*models.User
	err := r.db.WithContext(ctx).
		Omit("password", "deleted_at").
		Find(&users).Error
	if err != nil {
		r.logger.Error("[user] error: FindAllUsers:: ", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return users, nil
}

func (r *UserRepository) UpdateUser(ctx context.Context, m *models.User) error {
	if err := r.db.WithContext(ctx).
		Where("id = ?", m.ID).
		Updates(m).Error; err != nil {
		r.logger.Error("[user] error: UpdateUser:: ", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) Logout(ctx context.Context, userID string) error {
	if err := r.db.Table("users").Where("id = ?", userID).Update("refresh_token", "").Error; err != nil {
		r.logger.Error("[user] error: Logout::", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) CreateSignupPending(ctx context.Context, s *models.SignUpPending) error {
	if err := r.db.WithContext(ctx).Create(s).Error; err != nil {
		r.logger.Error("[user] error: CreateSignupPending::", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}
func (r *UserRepository) UpdateSignupPending(ctx context.Context, s *models.SignUpPending) error {
	if err := r.db.WithContext(ctx).Save(s).Error; err != nil {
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
	if err := r.db.WithContext(ctx).
		Where("email = ?", email).
		First(&s).
		Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		r.logger.Error("[user] error: GetSignupPendingRequest::", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return &s, nil
}

func (r *UserRepository) UpsertForgotPassword(
	ctx context.Context,
	m *models.ForgotPassword,
) error {
	if err := r.db.
		WithContext(ctx).
		Model(&models.ForgotPassword{}).
		Clauses(clause.OnConflict{
			Columns: []clause.Column{
				{Name: "email"},
			},
			DoUpdates: clause.AssignmentColumns([]string{
				"otp_hash",
				"expires_at",
			}),
		}).
		Where("email = ?", m.Email).
		Create(m).Error; err != nil {
		r.logger.Error("[user] error: ForgotPasswordInit::", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) FindForgotPassword(
	ctx context.Context,
	email string,
) (*models.ForgotPassword, error) {
	var f models.ForgotPassword
	if err := r.db.WithContext(ctx).
		Where("email = ?", email).
		First(&f).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, nil
		}
		r.logger.Error("[user] error: FindForgotPassword::", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return &f, nil
}

func (r *UserRepository) DeleteForgotPassword(ctx context.Context, id string) error {
	if err := r.db.
		Where("id = ?", id).
		Delete(&models.ForgotPassword{}).Error; err != nil {
		r.logger.Error("[user] error: DeleteForgotPassword:: ", err)
		return common.HandleDBError(err, domainerror.ErrUser)
	}
	return nil
}

func (r *UserRepository) FindOrCreateGoogleUser(ctx context.Context, user *models.User) (*models.User, error) {
	existingUser, err := r.FindUserByEmail(ctx, user.Email)
	if err != nil {
		return nil, err
	}

	if existingUser != nil {
		return existingUser, nil
	}

	// Create new Google OAuth user
	if err := r.db.WithContext(ctx).Create(user).Error; err != nil {
		r.logger.Error("[user] error: FindOrCreateGoogleUser::", err)
		return nil, common.HandleDBError(err, domainerror.ErrUser)
	}
	return user, nil
}

