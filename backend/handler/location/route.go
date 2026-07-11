package location

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/route"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller       *Controller
	logger           framework.Logger
	commonMiddleware *middlewares.CommonMiddleware
}

func NewRoute(
	controller *Controller,
	logger framework.Logger,
	commonMiddleware *middlewares.CommonMiddleware,
) *Route {
	return &Route{
		controller,
		logger,
		commonMiddleware,
	}
}

func RegisterRoute(
	router *route.Router,
	route *Route,
) {

	tags := []string{"Location"}
	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "findAllProvinces",
			Method:      http.MethodGet,
			Path:        "/location/provinces",
			Summary:     "Find All Provinces",
			Tags:        tags,
		},
		route.controller.HandleFindAllProvinces,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "findAllDistrictsByProvinceID",
			Method:      http.MethodGet,
			Path:        "/location/districts/{province_id}",
			Summary:     "Find All Districts By ProvinceID",
			Tags:        tags,
		},
		route.controller.HandlerFindDistrictsByProvinceID,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "findAllLocalBodiesByDistrictID",
			Method:      http.MethodGet,
			Path:        "/location/localbodies/{district_id}",
			Summary:     "Find All LocalBodies By DistrictID",
			Tags:        tags,
		},
		route.controller.HandlerFindLocalBodiesByDistrictID,
	)
}
