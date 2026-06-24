package user

import (
	"context"

	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo *repository.UserRepository
}

func NewService(repo *repository.UserRepository) *Service {
	return &Service{repo: repo}
}

func (s *Service) CreateUser(ctx context.Context, user *models.User) (*models.User, error) {
	return s.repo.CreateUser(ctx, user)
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
func (s *Service) DeleteSignupPending(ctx context.Context, id string) error {
	return s.repo.DeleteSignupPending(ctx, id)
}
