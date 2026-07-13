package location

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller       *Controller
	humaRouter       *infrastructure.HumaRouter
	commonMiddleware *middlewares.CommonMiddleware
}

func NewRoute(
	controller *Controller,
	humaRouter *infrastructure.HumaRouter,
	commonMiddleware *middlewares.CommonMiddleware,
) *Route {
	return &Route{
		controller:       controller,
		humaRouter:       humaRouter,
		commonMiddleware: commonMiddleware,
	}
}

func RegisterRoute(
	r *Route,
) {

	tags := []string{"Location"}
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "findAllProvinces",
			Method:      http.MethodGet,
			Path:        "/location/provinces",
			Summary:     "Find All Provinces",
			Tags:        tags,
		},
		r.controller.HandleFindAllProvinces,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "findAllDistrictsByProvinceID",
			Method:      http.MethodGet,
			Path:        "/location/districts/{province_id}",
			Summary:     "Find All Districts By ProvinceID",
			Tags:        tags,
		},
		r.controller.HandlerFindDistrictsByProvinceID,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "findAllLocalBodiesByDistrictID",
			Method:      http.MethodGet,
			Path:        "/location/localbodies/{district_id}",
			Summary:     "Find All LocalBodies By DistrictID",
			Tags:        tags,
		},
		r.controller.HandlerFindLocalBodiesByDistrictID,
	)
}
