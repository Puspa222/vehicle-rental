package business_owner_detail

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
		controller,
		commonMiddleware,
	}
}

func RegisterRoute(
	router *route.Router,
	r *Route,
) {
	protectedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "create-business-owner-details",
			Method:      http.MethodPost,
			Path:        "/business-owners/details",
			Summary:     "Create Business Owner Profile Details",
			Description: "Uploads citizenship front/back images and sets profile information.",
			Tags:        []string{"Business Owner Details"},
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCreateBusinessOwnerDetails,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "get-business-owner-details",
			Method:      http.MethodGet,
			Path:        "/business-owners/details/me",
			Summary:     "Get Current Business Owner Profile Details",
			Tags:        []string{"Business Owner Details"},
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessOwnerDetails,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "get-business-owner-details-by-id",
			Method:      http.MethodGet,
			Path:        "/business-owners/details/{id}",
			Summary:     "Get Current Business Owner Profile Details",
			Tags:        []string{"Business Owner Details"},
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleFindBusinessOwnerDetailsByID,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "update-business-owner-details",
			Method:      http.MethodPut,
			Path:        "/business-owners/details",
			Summary:     "Update Business Owner Profile Details",
			Description: "Updates profile values and allows replacing citizenship files optionally.",
			Tags:        []string{"Business Owner Details"},
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateBusinessOwnerDetails,
	)
}
