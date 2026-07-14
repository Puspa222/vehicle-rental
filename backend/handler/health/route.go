package health

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller *Controller
	humaRouter *infrastructure.HumaRouter
}

func NewRoute(
	controller *Controller,
	humaRouter *infrastructure.HumaRouter,
) *Route {
	return &Route{
		controller,
		humaRouter,
	}
}

func RegisterRoute(
	r *Route,
) {
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "health-check",
			Method:      "GET",
			Path:        "/health",
			Summary:     "Health Check",
			Tags:        []string{"Health"},
		},
		r.controller.Health,
	)
}
