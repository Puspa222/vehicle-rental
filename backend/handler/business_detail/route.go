package business_detail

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
	protectedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()
	tags := []string{"Business Details"}

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "create-business-details",
			Method:      http.MethodPost,
			Path:        "/business-details",
			Summary:     "Create Business Details",
			Description: "Registers business profile details and address.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCreateBusinessDetail,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-business-details",
			Method:      http.MethodGet,
			Path:        "/business-details/me",
			Summary:     "Get Current Business Details",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessDetail,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-business-details-by-id",
			Method:      http.MethodGet,
			Path:        "/business-details/{id}",
			Summary:     "Get Business Details By ID",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessDetailByID,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "update-business-details",
			Method:      http.MethodPut,
			Path:        "/business-details",
			Summary:     "Update Business Details",
			Description: "Updates business profile values and address.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateBusinessDetail,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "filter-business-details",
			Method:      http.MethodGet,
			Path:        "/business-details",
			Summary:     "Filter Business Details",
			Description: "Returns paginated business details. Pass latitude and longitude to sort by nearest shops; optional radius_km filters by distance.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFilterBusinessDetail,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "update-kyc-status",
			Method:      http.MethodPatch,
			Path:        "/business-details/kyc/{id}",
			Summary:     "Update KYC Status",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateBusinessDetailKYCStatus,
	)
}
