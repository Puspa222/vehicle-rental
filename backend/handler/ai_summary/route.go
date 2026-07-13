package ai_summary

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/danielgtaylor/huma/v2"
)

// Route registers AI summary HTTP routes.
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
	tags := []string{"AI Summary"}

	// POST /ai/summary — called by the Python AI service to persist its result.
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "save-ai-summary",
			Method:      http.MethodPost,
			Path:        "/ai/summary",
			Summary:     "Save AI Verification Result",
			Description: "Stores or replaces the AI verification answer and step summary for a business.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleSaveAISummary,
	)

	// GET /ai/summary/{id} — fetches the stored result by business_id.
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-ai-summary",
			Method:      http.MethodGet,
			Path:        "/ai/summary/{id}",
			Summary:     "Get AI Verification Result",
			Description: "Returns the stored AI verification result for the given business ID.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleGetAISummary,
	)
}
