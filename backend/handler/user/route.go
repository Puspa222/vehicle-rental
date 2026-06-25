package user

import (
	"github.com/Puspa222/vehicle-rental/backend/route"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller *Controller
}

func NewRoute(controller *Controller) *Route {
	return &Route{
		controller: controller,
	}
}

func RegisterRoute(
	router *route.Router,
	route *Route,
) {
	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "signup-init",
			Method:      "POST",
			Path:        "/auth/signup/init",
			Summary:     "Initialize Signup and Send OTP",
			Tags:        []string{"Authentication"},
		},
		route.controller.HandleSignupInit,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "create-user",
			Method:      "POST",
			Path:        "/users",
			Summary:     "Create User",
			Tags:        []string{"User"},
		},
		route.controller.HandleCreateUser,
	)
}
