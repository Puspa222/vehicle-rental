package vehicle

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo              *repository.VehicleRepository
	logger            framework.Logger
	businessRepo      *repository.BusinessDetailRepository
	businessOwnerRepo *repository.BusinessOwnerDetailRepository
}

func NewService(
	repo *repository.VehicleRepository,
	logger framework.Logger,
	businessRepo *repository.BusinessDetailRepository,
	businessOwnerRepo *repository.BusinessOwnerDetailRepository,
) *Service {
	return &Service{
		repo,
		logger,
		businessRepo,
		businessOwnerRepo,
	}
}

func (s *Service) CreateVehicle(
	ctx context.Context,
	vehicle *models.Vehicle,
	userID string,
) (*models.Vehicle, error) {
	bd, err := s.businessRepo.FindBusinessDetailByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	vehicle.BusinessID = &bd.ID
	return s.repo.CreateVehicle(ctx, vehicle)
}

func (s *Service) GetVehicleByID(
	ctx context.Context,
	id string,
) (*models.Vehicle, error) {
	return s.repo.GetVehicleByID(ctx, id)
}

func (s *Service) FilterVehicle(
	ctx context.Context,
	page, limit int,
	f models.FilterVehicle,
) (*common.PaginatedResult[models.Vehicle], error) {
	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}
	return s.repo.FilterVehicle(ctx, pagination, f)
}

func (s *Service) UpdateVehicle(
	ctx context.Context,
	vehicle *models.Vehicle,
	userID string,
) (*models.Vehicle, error) {
	_, err := s.validateVehicleUpdatePermission(ctx, userID, vehicle.ID)
	if err != nil {
		return nil, err
	}
	return s.repo.UpdateVehicle(ctx, vehicle)
}

func (s *Service) UpdateVehicleAvailableNumber(
	ctx context.Context,
	vehicleID, userID string,
	availableNumber int,
) (*models.Vehicle, error) {
	vehicle, err := s.validateVehicleUpdatePermission(ctx, userID, vehicleID)
	if err != nil {
		return nil, err
	}
	vehicle.AvailableNumber = availableNumber
	return s.repo.UpdateVehicle(ctx, vehicle)
}

func (s *Service) validateVehicleUpdatePermission(
	ctx context.Context,
	userID string,
	vehicleID string,
) (*models.Vehicle, error) {
	vehicle, err := s.repo.GetVehicleByID(ctx, vehicleID)
	if err != nil {
		s.logger.Errorf("error getting vehicle by id: %v", err)
		return nil, err
	}
	if vehicle.Business == nil || vehicle.Business.Owner.UserID != userID {
		return nil, domainerror.ErrForbidden
	}
	return vehicle, nil
}
