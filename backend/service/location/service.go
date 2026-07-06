package location

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo   *repository.LocationRepository
	env    *framework.Env
	logger framework.Logger
}

func NewService(
	repo *repository.LocationRepository,
	env *framework.Env,
	logger framework.Logger,
) *Service {
	return &Service{
		repo:   repo,
		env:    env,
		logger: logger,
	}
}

func (s *Service) FindAllProvinces(ctx context.Context) ([]models.Province, error) {
	return s.repo.FindAllProvinces()
}

func (s *Service) FindDistrictsByProvinceID(ctx context.Context, provinceID string) ([]models.District, error) {
	return s.repo.FindDistrictsByProvinceID(provinceID)
}

func (s *Service) FindLocalBodiesByDistrictID(ctx context.Context, districtID string) ([]models.LocalBody, error) {
	return s.repo.FindLocalBodiesByDistrictID(districtID)
}
