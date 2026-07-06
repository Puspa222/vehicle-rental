package location

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/service/location"
)

type Controller struct {
	service *location.Service
	logger  framework.Logger
}

func NewController(
	service *location.Service,
	logger framework.Logger,
) *Controller {
	return &Controller{service, logger}
}

func (c *Controller) HandleFindAllProvinces(
	ctx context.Context,
	input *struct{},
) (*common.Response[common.ListResult[models.Province]], error) {
	provinceList, err := c.service.FindAllProvinces(ctx)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[common.ListResult[models.Province]]{
		Body: common.ListResult[models.Province]{
			Items: provinceList,
		},
	}, nil
}

func (c *Controller) HandlerFindDistrictsByProvinceID(
	ctx context.Context,
	input *struct {
		ProvinceID string `json:"province_id" path:"province_id" required:"true"`
	},
) (*common.Response[common.ListResult[models.District]], error) {
	districtList, err := c.service.FindDistrictsByProvinceID(ctx, input.ProvinceID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	return &common.Response[common.ListResult[models.District]]{
		Body: common.ListResult[models.District]{
			Items: districtList,
		},
	}, nil
}

func (c *Controller) HandlerFindLocalBodiesByDistrictID(
	ctx context.Context,
	input *struct {
		DistrictID string `json:"district_id" path:"district_id" required:"true"`
	},
) (*common.Response[common.ListResult[models.LocalBody]], error) {
	localBodyList, err := c.service.FindLocalBodiesByDistrictID(ctx, input.DistrictID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	return &common.Response[common.ListResult[models.LocalBody]]{
		Body: common.ListResult[models.LocalBody]{
			Items: localBodyList,
		},
	}, nil
}
