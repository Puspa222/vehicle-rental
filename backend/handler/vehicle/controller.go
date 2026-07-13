package vehicle

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/vehicle"
)

type Controller struct {
	logger  framework.Logger
	service *vehicle.Service
}

func NewController(
	logger framework.Logger,
	service *vehicle.Service,
) *Controller {
	return &Controller{
		logger:  logger,
		service: service,
	}
}

func (c *Controller) HandleCreateVehicle(
	ctx context.Context,
	input *common.Request[VehicleCreateDTO],
) (*common.Response[VehicleDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	createdVehicle, err := c.service.CreateVehicle(
		ctx,
		input.Body.ToModel(),
		userID,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := VehicleDTO{}
	return &common.Response[VehicleDTO]{
		Body: utils.SafeDeref(res.FromModel(createdVehicle)),
	}, nil
}

func (c *Controller) HandleGetVehicleByID(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[VehicleDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	vehicle, err := c.service.GetVehicleByID(ctx, input.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := VehicleDTO{}
	return &common.Response[VehicleDTO]{
		Body: utils.SafeDeref(res.FromModel(vehicle)),
	}, nil
}

func (c *Controller) HandleFilterVehicle(
	ctx context.Context,
	input *VehicleFilterDTO,
) (*common.Response[common.PaginatedResult[VehicleDTO]], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	page := input.GetPage()
	limit := input.GetLimit()

	result, err := c.service.FilterVehicle(
		ctx,
		page,
		limit,
		utils.SafeDeref(input.ToModel()),
	)

	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	items := make([]VehicleDTO, 0, len(result.Items))
	dto := VehicleDTO{}

	for _, v := range result.Items {
		items = append(items, utils.SafeDeref(dto.FromModel(&v)))
	}

	return &common.Response[common.PaginatedResult[VehicleDTO]]{
		Body: common.PaginatedResult[VehicleDTO]{
			Total:   result.Total,
			Items:   items,
			HasNext: result.HasNext,
		},
	}, nil
}

func (c *Controller) HandleUpdateVehicle(
	ctx context.Context,
	input *common.RequestWithIDPath[VehicleUpdateDTO],
) (*common.Response[VehicleDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	vehicle, err := c.service.GetVehicleByID(ctx, input.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	vehicle.Type = input.Body.Type
	vehicle.FuelType = input.Body.FuelType
	vehicle.Photos = input.Body.ToModel().Photos
	vehicle.TotalNumber = input.Body.TotalNumber
	vehicle.AvailableNumber = input.Body.AvailableNumber
	vehicle.Company = input.Body.Company
	vehicle.Model = input.Body.Model
	vehicle.PricingType = input.Body.PricingType
	vehicle.Amount = input.Body.Amount
	vehicle.Note = input.Body.Note

	updatedVehicle, err := c.service.UpdateVehicle(
		ctx,
		vehicle,
		userID,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := VehicleDTO{}
	return &common.Response[VehicleDTO]{
		Body: utils.SafeDeref(res.FromModel(updatedVehicle)),
	}, nil
}

func (c *Controller) HandleUpdateVehicleAvailableNumber(
	ctx context.Context,
	input *common.RequestWithIDPath[VehicleAvailabilityUpdateDTO],
) (*common.Response[VehicleDTO], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	vehicle, err := c.service.UpdateVehicleAvailableNumber(
		ctx,
		input.ID,
		userID,
		input.Body.AvailableNumber,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	res := VehicleDTO{}
	return &common.Response[VehicleDTO]{
		Body: utils.SafeDeref(res.FromModel(vehicle)),
	}, nil
}
