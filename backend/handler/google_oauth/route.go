package google_oauth

import (
	"net/http"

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
		controller: controller,
		humaRouter: humaRouter,
	}
}

func RegisterRoute(r *Route) {
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID:   "google-oauth-login",
			Method:        http.MethodGet,
			Path:          "/auth/google",
			Summary:       "Google OAuth Login",
			Description:   "Redirects user to Google's OAuth consent screen",
			Tags:          []string{"Authentication"},
			DefaultStatus: http.StatusFound, // 302 redirect to Google consent screen
		},
		r.controller.HandleGoogleLogin,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "google-oauth-callback",
			Method:      http.MethodGet,
			Path:        "/auth/google/callback",
			Summary:     "Google OAuth Callback",
			Description: "Exchanges code from Google, authenticates user, and returns access token",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleGoogleCallback,
	)
}
