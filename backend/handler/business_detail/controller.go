package business_detail

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/business_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/business_owner_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/notification"
)

type Controller struct {
	logger               framework.Logger
	service              *business_detail.Service
	businessOwnerService *business_owner_detail.Service
	notificationService  *notification.Service
	env                  *framework.Env
}

func NewController(
	logger framework.Logger,
	service *business_detail.Service,
	businessOwnerService *business_owner_detail.Service,
	notificationService *notification.Service,
	env *framework.Env,
) *Controller {
	return &Controller{
		logger,
		service,
		businessOwnerService,
		notificationService,
		env,
	}
}

func (c *Controller) HandleCreateBusinessDetail(
	ctx context.Context,
	input *common.Request[BusinessDetailCreateDTO],
) (*common.Response[BusinessDetailDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	businessDetail := input.Body.ToModel()
	createdDetail, err := c.service.CreateBusinessDetail(ctx, businessDetail, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessDetailDTO{}
	return &common.Response[BusinessDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(createdDetail)),
	}, nil
}

func (c *Controller) HandleFindBusinessDetail(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[BusinessDetailDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	ownerDetail, err := c.businessOwnerService.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if ownerDetail == nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrBusinessOwnerDetailDoesNotExist)
	}

	detail, err := c.service.FindBusinessDetailByOwnerID(ctx, ownerDetail.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessDetailDTO{}
	return &common.Response[BusinessDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(detail)),
	}, nil
}

func (c *Controller) HandleFindBusinessDetailByID(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[BusinessDetailDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	detail, err := c.service.FindBusinessDetailByID(ctx, input.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessDetailDTO{}
	return &common.Response[BusinessDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(detail)),
	}, nil
}

func (c *Controller) HandleUpdateBusinessDetail(
	ctx context.Context,
	input *common.Request[BusinessDetailCreateDTO],
) (*common.Response[BusinessDetailDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	ownerDetail, err := c.businessOwnerService.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if ownerDetail == nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrBusinessOwnerDetailDoesNotExist)
	}
	var previousKYCStatus string

	existingDetail, err := c.service.FindBusinessDetailByOwnerID(ctx, ownerDetail.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	previousKYCStatus = existingDetail.KYCStatus

	switch existingDetail.KYCStatus {
	case framework.KYCStatusApproved:
		return nil, common.HandleResponseError(c.logger, domainerror.ErrKYCAlreadyApproved)
	case framework.KYCStatusPending:
		return nil, common.HandleResponseError(c.logger, domainerror.ErrKYCInPending)
	case framework.KYCStatusRejected:
		existingDetail.KYCStatus = framework.KYCStatusPending
		go func() {
			if err := c.notificationService.SendRegistrationResubmittedToAdmin(
				ctx,
				c.env.OTP_Gmail,
				existingDetail.BusinessName,
				ownerDetail.FirstName,
			); err != nil {
				c.logger.Errorf("error: SendRegistrationResubmittedToAdmin err::", err.Error())
			}
		}()
	}

	existingDetail.BusinessName = input.Body.BusinessName
	existingDetail.BusinessPhoto = input.Body.BusinessPhoto
	existingDetail.PANNumber = input.Body.PANNumber
	existingDetail.RegistrationNumber = input.Body.RegistrationNumber
	existingDetail.DetailsCompleted = true

	if existingDetail.Address != nil {
		existingDetail.Address.Province = input.Body.Address.Province
		existingDetail.Address.District = input.Body.Address.District
		existingDetail.Address.LocalBody = input.Body.Address.LocalBody
		existingDetail.Address.WardNo = input.Body.Address.WardNo
		existingDetail.Address.Tole = input.Body.Address.Tole
		existingDetail.Address.ZipCode = input.Body.Address.ZipCode
		existingDetail.Address.Latitude = input.Body.Address.Latitude
		existingDetail.Address.Longitude = input.Body.Address.Longitude
		existingDetail.Address.LocationURL = input.Body.Address.LocationURL
	} else {
		existingDetail.Address = input.Body.Address.ToModel()
	}

	updatedDetail, err := c.service.UpdateBusinessDetail(ctx, existingDetail, previousKYCStatus)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessDetailDTO{}
	return &common.Response[BusinessDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(updatedDetail)),
	}, nil
}

func (c *Controller) HandleFilterBusinessDetail(
	ctx context.Context,
	input *FilterBusinessDetailDTO,
) (*common.Response[common.PaginatedResult[BusinessDetailDTO]], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}
	page := input.GetPage()
	limit := input.GetLimit()
	filter := input.ToModel()

	result, err := c.service.FilterBusinessDetail(
		ctx,
		page,
		limit,
		filter,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	items := make([]BusinessDetailDTO, 0, len(result.Items))

	for _, business := range result.Items {
		dto := BusinessDetailDTO{}
		item := utils.SafeDeref(dto.FromModel(&business))
		if filter.HasNearby() && item.Address != nil {
			distance := utils.HaversineKm(
				filter.Latitude,
				filter.Longitude,
				item.Address.Latitude,
				item.Address.Longitude,
			)
			item.Address.DistanceKm = &distance
		}
		items = append(items, item)
	}

	return &common.Response[common.PaginatedResult[BusinessDetailDTO]]{
		Body: common.PaginatedResult[BusinessDetailDTO]{
			Total:   result.Total,
			Items:   items,
			HasNext: result.HasNext,
		},
	}, nil
}

func (c *Controller) HandleUpdateBusinessDetailKYCStatus(
	ctx context.Context,
	input *common.RequestWithIDPath[UpdateBusinessDetailStatusDTO],
) (*common.Response[common.MessageOnly], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}
	status := input.Body.Status
	if status == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidInput)
	}
	if err := c.service.UpdateBusinessDetailKYCStatus(ctx, input.ID, status); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "KYC status updated successfully.",
		},
	}, nil
}
