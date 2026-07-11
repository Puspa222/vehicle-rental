package business_owner_detail

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo   *repository.BusinessOwnerDetailRepository
	logger framework.Logger
}

func NewService(
	repo *repository.BusinessOwnerDetailRepository,
	logger framework.Logger,
) *Service {
	return &Service{
		repo,
		logger,
	}
}

func (s *Service) CreateBusinessOwnerDetail(
	ctx context.Context,
	businessOwner *models.BusinessOwnerDetail,
) (*models.BusinessOwnerDetail, error) {
	createdDetail, err := s.repo.CreateBusinessOwnerDetail(ctx, businessOwner)
	if err != nil {
		s.logger.Errorf("error creating business owner details: %v", err.Error())
		return nil, err
	}
	return createdDetail, nil
}

func (s *Service) FindBusinessOwnerDetailByUserID(
	ctx context.Context,
	userID string,
) (*models.BusinessOwnerDetail, error) {
	detail, err := s.repo.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		s.logger.Errorf("error finding business owner details by user id %s: %v", userID, err.Error())
		return nil, err
	}
	return detail, nil
}

func (s *Service) FindAllBusinessOwnerDetails(ctx context.Context) ([]*models.BusinessOwnerDetail, error) {
	details, err := s.repo.FindAllBusinessOwnerDetails(ctx)
	if err != nil {
		s.logger.Errorf("error finding all business owner details: %v", err.Error())
		return nil, err
	}
	return details, nil
}

func (s *Service) UpdateBusinessOwnerDetail(
	ctx context.Context,
	businessOwner *models.BusinessOwnerDetail,
) (*models.BusinessOwnerDetail, error) {
	
	updatedDetail, err := s.repo.UpdateBusinessOwnerDetail(ctx, businessOwner)
	if err != nil {
		s.logger.Errorf("error updating business owner details: %v", err.Error())
		return nil, err
	}
	return updatedDetail, nil
}
