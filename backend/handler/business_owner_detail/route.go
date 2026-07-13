package business_owner_detail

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
	tags := []string{"Business Owner Details"}

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "create-business-owner-details",
			Method:      http.MethodPost,
			Path:        "/business-owners/details",
			Summary:     "Create Business Owner Profile Details",
			Description: "Uploads citizenship front/back images and sets profile information.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCreateBusinessOwnerDetails,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-business-owner-details",
			Method:      http.MethodGet,
			Path:        "/business-owners/details/me",
			Summary:     "Get Current Business Owner Profile Details",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessOwnerDetails,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-all-business-owner-details",
			Method:      http.MethodGet,
			Path:        "/business-owners/details",
			Summary:     "Get All Business Owner Profile Details",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindAllBusinessOwnerDetails,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-business-owner-details-by-user-id",
			Method:      http.MethodGet,
			Path:        "/business-owners/details/{id}",
			Summary:     "Get Business Owner Details By User ID",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessOwnerDetailsByUserID,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "update-business-owner-details",
			Method:      http.MethodPut,
			Path:        "/business-owners/details",
			Summary:     "Update Business Owner Profile Details",
			Description: "Updates profile values and allows replacing citizenship files optionally.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateBusinessOwnerDetails,
	)
}
