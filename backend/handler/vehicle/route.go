package vehicle

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/route"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller       *Controller
	commonMiddleware *middlewares.CommonMiddleware
}

func NewRoute(
	controller *Controller,
	commonMiddleware *middlewares.CommonMiddleware,
) *Route {
	return &Route{
		controller:       controller,
		commonMiddleware: commonMiddleware,
	}
}

func RegisterRoute(
	router *route.Router,
	r *Route,
) {
	protectedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()
	tags := []string{"Vehicle"}

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "create-vehicle",
			Method:      http.MethodPost,
			Path:        "/vehicles",
			Summary:     "Create Vehicle",
			Description: "Creates a new vehicle for the authenticated business owner.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCreateVehicle,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "filter-vehicles",
			Method:      http.MethodGet,
			Path:        "/vehicles",
			Summary:     "Filter Vehicles",
			Description: "Returns a paginated list of vehicles.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFilterVehicle,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "get-vehicle-by-id",
			Method:      http.MethodGet,
			Path:        "/vehicles/{id}",
			Summary:     "Get Vehicle By ID",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleGetVehicleByID,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "update-vehicle",
			Method:      http.MethodPut,
			Path:        "/vehicles/{id}",
			Summary:     "Update Vehicle",
			Description: "Updates an existing vehicle.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateVehicle,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "update-vehicle-available-number",
			Method:      http.MethodPatch,
			Path:        "/vehicles/{id}/available-number",
			Summary:     "Update Vehicle Available Number",
			Description: "Updates only the available number of a vehicle.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateVehicleAvailableNumber,
	)
}
