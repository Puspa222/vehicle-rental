package business_detail

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
	"github.com/Puspa222/vehicle-rental/backend/service/notification"
)

type Service struct {
	repo                *repository.BusinessDetailRepository
	logger              framework.Logger
	businessOwnerRepo   *repository.BusinessOwnerDetailRepository
	notificationService *notification.Service
	env                 *framework.Env
}

func NewService(
	repo *repository.BusinessDetailRepository,
	logger framework.Logger,
	businessOwnerRepo *repository.BusinessOwnerDetailRepository,
	notificationService *notification.Service,
	env *framework.Env,
) *Service {
	return &Service{
		repo,
		logger,
		businessOwnerRepo,
		notificationService,
		env,
	}
}

func (s *Service) CreateBusinessDetail(
	ctx context.Context,
	businessDetail *models.BusinessDetail,
	userID string,
) (*models.BusinessDetail, error) {
	businessOwner, err := s.businessOwnerRepo.FindBusinessOwnerDetailByUserID(ctx, userID)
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

func (s *Service) FindBusinessDetailByUserID(
	ctx context.Context,
	userID string,
) (*models.BusinessDetail, error) {
	return s.repo.FindBusinessDetailByUserID(ctx, userID)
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
	previousKYCStatus string,
) (*models.BusinessDetail, error) {
	if previousKYCStatus == framework.KYCStatusRejected {
		businessDetail.KYCStatus = framework.KYCStatusReSubmitted
		go func() {
			if err := s.notificationService.SendRegistrationResubmittedToAdmin(
				ctx,
				s.env.OTP_Gmail,
				businessDetail.BusinessName,
				businessDetail.Owner.User.FullName,
			); err != nil {
				s.logger.Errorf("error sending registration resubmitted notification to owner: %v", err.Error())
			}
		}()
	}
	updatedDetail, err := s.repo.UpdateBusinessDetail(ctx, businessDetail)
	if err != nil {
		s.logger.Errorf("error updating business details: %v", err.Error())
		return nil, err
	}
	return updatedDetail, nil
}

func (s *Service) FilterBusinessDetail(
	ctx context.Context,
	page, limit int,
	filter models.FilterBusinessDetail,
) (*common.PaginatedResult[models.BusinessDetail], error) {
	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}
	role := common.GetUserRoleFromContext(ctx)
	if role == framework.RoleCustomer {
		filter.KYCStatus = framework.KYCStatusApproved
	}

	return s.repo.FilterBusinessDetail(ctx, pagination, filter)
}

func (s *Service) UpdateBusinessDetailKYCStatus(
	ctx context.Context,
	businessDetailID, status string,
) error {
	businessDetail, err := s.repo.FindBusinessDetailByID(ctx, businessDetailID)
	if err != nil {
		return err
	}
	businessDetail.KYCStatus = status
	if _, err := s.repo.UpdateBusinessDetail(ctx, businessDetail); err != nil {
		return err
	}
	switch status {
	case framework.KYCStatusApproved:
		go func() {
			if err := s.notificationService.
				SendRegistrationAcceptedToOwner(
					ctx,
					businessDetail.Owner.User.Email,
					businessDetail.BusinessName,
				); err != nil {
				s.logger.Errorf("error sending registration accepted notification to owner: %v", err.Error())
			}
		}()
	case framework.KYCStatusRejected:
		go func() {
			if err := s.notificationService.
				SendRegistrationRejectedToOwner(
					ctx,
					businessDetail.Owner.User.Email,
					businessDetail.BusinessName,
				); err != nil {
				s.logger.Errorf("error sending registration rejected notification to owner: %v", err.Error())
			}
		}()
	}

	return nil

}
