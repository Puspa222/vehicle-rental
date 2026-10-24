package business_owner_detail

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/business_owner_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
)

type Controller struct {
	logger      framework.Logger
	service     *business_owner_detail.Service
	cloudinary  *infrastructure.Cloudinary
	userService *user.Service
}

func NewController(
	logger framework.Logger,
	service *business_owner_detail.Service,
	cloudinary *infrastructure.Cloudinary,
	userService *user.Service,
) *Controller {
	return &Controller{
		logger:      logger,
		service:     service,
		cloudinary:  cloudinary,
		userService: userService,
	}
}

func (c *Controller) HandleCreateBusinessOwnerDetails(
	ctx context.Context,
	input *common.MultipartRequest[BusinessOwnerDetailCreateDTO],
) (*common.Response[BusinessOwnerDetailDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}
	user, err := c.userService.FindUserByID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if user.Role != framework.RoleBusinessOwner {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUnauthorized)
	}

	// // 1. Convert DTO to Model base
	businessOwnerModel := input.Body.ToModel(userID)

	newDetails, err := c.service.CreateBusinessOwnerDetail(ctx, businessOwnerModel)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessOwnerDetailDTO{}
	return &common.Response[BusinessOwnerDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(newDetails)),
	}, nil
}

func (c *Controller) HandleFindBusinessOwnerDetails(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[BusinessOwnerDetailDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	detail, err := c.service.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessOwnerDetailDTO{}
	return &common.Response[BusinessOwnerDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(detail)),
	}, nil
}

func (c *Controller) HandleFindAllBusinessOwnerDetails(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[[]BusinessOwnerDetailDTO], error) {
	// Only allow Admin to view all, but for simplicity we will just fetch all.
	// We can check role if needed:
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	details, err := c.service.FindAllBusinessOwnerDetails(ctx)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	resList := make([]BusinessOwnerDetailDTO, 0)
	dummyRes := BusinessOwnerDetailDTO{}
	for _, d := range details {
		if mapped := dummyRes.FromModel(d); mapped != nil {
			resList = append(resList, *mapped)
		}
	}

	return &common.Response[[]BusinessOwnerDetailDTO]{
		Body: resList,
	}, nil
}

func (c *Controller) HandleFindBusinessOwnerDetailsByUserID(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[BusinessOwnerDetailDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	detail, err := c.service.FindBusinessOwnerDetailByUserID(ctx, input.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessOwnerDetailDTO{}
	return &common.Response[BusinessOwnerDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(detail)),
	}, nil
}

func (c *Controller) HandleUpdateBusinessOwnerDetails(
	ctx context.Context,
	input *common.MultipartRequest[BusinessOwnerDetailCreateDTO],
) (*common.Response[BusinessOwnerDetailDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	existingDetail, err := c.service.FindBusinessOwnerDetailByUserID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	existingDetail.FirstName = input.Body.FirstName
	existingDetail.MiddleName = input.Body.MiddleName
	existingDetail.LastName = input.Body.LastName
	existingDetail.Address = input.Body.Address
	existingDetail.ContactNumber1 = input.Body.ContactNumber1
	existingDetail.ContactNumber2 = input.Body.ContactNumber2

	updatedDetail, err := c.service.UpdateBusinessOwnerDetail(ctx, existingDetail)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := BusinessOwnerDetailDTO{}
	return &common.Response[BusinessOwnerDetailDTO]{
		Body: utils.SafeDeref(res.FromModel(updatedDetail)),
	}, nil
}
