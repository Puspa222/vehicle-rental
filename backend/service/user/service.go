package user

import (
	"context"

	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo   *repository.UserRepository
	logger framework.Logger
}

func NewService(
	repo *repository.UserRepository,
	logger framework.Logger,
) *Service {
	return &Service{
		repo,
		logger,
	}
}

func (s *Service) CreateUser(
	ctx context.Context,
	user *models.User,
	signupPendingID string,
) (*models.User, error) {

	err := s.repo.Transaction(ctx, func(repo *repository.UserRepository) error {
		if _, err := repo.CreateUser(ctx, user); err != nil {
			s.logger.Errorf("error creating user %v", err.Error())
			return err
		}
		if err := repo.DeleteSignupPending(ctx, signupPendingID); err != nil {
			s.logger.Errorf("error deleting signup pending %v", err.Error())
			return err
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return user, nil
}

func (s *Service) CheckExistingUser(
	ctx context.Context,
	email string,
) error {
	existing, err := s.repo.FindUserByEmail(ctx, email)
	if err != nil {
		return err
	}
	if existing != nil {
		return domainerror.ErrUserAlreadyExist
	}
	return nil
}

func (s *Service) FindSignupPendingRequest(ctx context.Context, email string) (*models.SignUpPending, error) {
	return s.repo.GetSignupPendingRequest(ctx, email)
}

func (s *Service) CreateSignupPending(ctx context.Context, sp *models.SignUpPending) error {
	return s.repo.CreateSignupPending(ctx, sp)
}

func (s *Service) UpdateSignupPending(ctx context.Context, sp *models.SignUpPending) error {
	return s.repo.UpdateSignupPending(ctx, sp)
}

func (s *Service) FindUserByID(ctx context.Context, id string) (*models.User, error) {
	return s.repo.FindUserByID(ctx, id)
}

func (s *Service) FindAllUsers(ctx context.Context) ([]*models.User, error) {
	return s.repo.FindAllUsers(ctx)
}

func (s *Service) FindUserByEmail(ctx context.Context, email string) (*models.User, error) {
	return s.repo.FindUserByEmail(ctx, email)
}

func (s *Service) UpdateUser(ctx context.Context, m *models.User) error {
	return s.repo.UpdateUser(ctx, m)
}

func (s *Service) Logout(ctx context.Context, userID string) error {
	return s.repo.Logout(ctx, userID)
}

func (s *Service) UpsertForgotPassword(
	ctx context.Context,
	m *models.ForgotPassword,
) error {
	return s.repo.UpsertForgotPassword(ctx, m)
}

func (s *Service) FindForgotPassword(
	ctx context.Context,
	email string,
) (*models.ForgotPassword, error) {
	return s.repo.FindForgotPassword(ctx, email)
}

func (s *Service) ResetPassword(
	ctx context.Context,
	user *models.User,
	forgotPasswordID string,
) error {
	return s.repo.Transaction(ctx, func(repo *repository.UserRepository) error {
		if err := repo.UpdateUser(ctx, user); err != nil {
			return err
		}

		if err := repo.DeleteForgotPassword(ctx, forgotPasswordID); err != nil {
			return err
		}

		return nil
	})
}

func (s *Service) FindOrCreateGoogleUser(ctx context.Context, user *models.User) (*models.User, error) {
	return s.repo.FindOrCreateGoogleUser(ctx, user)
}

