package business_detail

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
	"github.com/Puspa222/vehicle-rental/backend/service/business_owner_detail"
)

type Service struct {
	repo                 *repository.BusinessDetailRepository
	logger               framework.Logger
	businessOwnerService *business_owner_detail.Service
}

func NewService(
	repo *repository.BusinessDetailRepository,
	logger framework.Logger,
	businessOwnerService *business_owner_detail.Service,
) *Service {
	return &Service{
		repo,
		logger,
		businessOwnerService,
	}
}

func (s *Service) CreateBusinessDetail(
	ctx context.Context,
	businessDetail *models.BusinessDetail,
	userID string,
) (*models.BusinessDetail, error) {
	businessOwner, err := s.businessOwnerService.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		s.logger.Errorf("error finding business owner detail by user id %s: %v", userID, err.Error())
		return nil, err
	}
	businessDetail.OwnerID = businessOwner.ID
	createdDetail, err := s.repo.CreateBusinessDetail(ctx, businessDetail)
	if err != nil {
		s.logger.Errorf("error creating business details: %v", err.Error())
		return nil, err
	}
	return createdDetail, nil
}

func (s *Service) FindBusinessDetailByOwnerID(
	ctx context.Context,
	ownerID string,
) (*models.BusinessDetail, error) {
	detail, err := s.repo.FindBusinessDetailByOwnerID(ctx, ownerID)
	if err != nil {
		s.logger.Errorf("error finding business details by owner id %s: %v", ownerID, err.Error())
		return nil, err
	}
	return detail, nil
}

func (s *Service) FindBusinessDetailByID(
	ctx context.Context,
	id string,
) (*models.BusinessDetail, error) {
	detail, err := s.repo.FindBusinessDetailByID(ctx, id)
	if err != nil {
		s.logger.Errorf("error finding business details by id %s: %v", id, err.Error())
		return nil, err
	}
	return detail, nil
}

func (s *Service) UpdateBusinessDetail(
	ctx context.Context,
	businessDetail *models.BusinessDetail,
) (*models.BusinessDetail, error) {
	updatedDetail, err := s.repo.UpdateBusinessDetail(ctx, businessDetail)
	if err != nil {
		s.logger.Errorf("error updating business details: %v", err.Error())
		return nil, err
	}
	return updatedDetail, nil
}
