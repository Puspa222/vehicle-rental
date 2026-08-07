package review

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

func RegisterRoute(r *Route) {
	protectedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()
	tags := []string{"Reviews"}

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID:   "create-review",
			Method:        http.MethodPost,
			Path:          "/businesses/{id}/reviews",
			Summary:       "Create Business Review",
			Tags:          tags,
			Middlewares:   protectedMiddlewares,
			DefaultStatus: http.StatusCreated,
		},
		r.controller.HandleCreateReview,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-business-reviews",
			Method:      http.MethodGet,
			Path:        "/businesses/{business_id}/reviews",
			Summary:     "Get Business Reviews",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleGetBusinessReviews,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "update-review",
			Method:      http.MethodPut,
			Path:        "/reviews/{review_id}",
			Summary:     "Update Business Review",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateReview,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "delete-review",
			Method:      http.MethodDelete,
			Path:        "/reviews/{review_id}",
			Summary:     "Delete Business Review",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleDeleteReview,
	)
}
