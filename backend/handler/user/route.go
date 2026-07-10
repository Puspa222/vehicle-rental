package user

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
	route *Route,
) {
	commonUsedMiddlewares := route.commonMiddleware.GetProtectedMiddleware()

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "signup-init",
			Method:      http.MethodPost,
			Path:        "/auth/signup/init",
			Summary:     "Initialize Signup and Send OTP",
			Tags:        []string{"Authentication"},
		},
		route.controller.HandleSignupInit,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "login",
			Method:      http.MethodPost,
			Path:        "/login",
			Summary:     "Login User",
			Tags:        []string{"Authentication"},
		},
		route.controller.HandleLogin,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "logout",
			Method:      http.MethodPost,
			Path:        "/logout",
			Summary:     "Logout",
			Tags:        []string{"Authentication"},
			Middlewares: commonUsedMiddlewares,
		},
		route.controller.HandleLogout,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "create-user",
			Method:      http.MethodPost,
			Path:        "/users",
			Summary:     "Create User",
			Tags:        []string{"User"},
		},
		route.controller.HandleCreateUser,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "get-all-users",
			Method:      http.MethodGet,
			Path:        "/users",
			Summary:     "Get All Users",
			Tags:        []string{"User"},
			Middlewares: commonUsedMiddlewares,
		},
		route.controller.HandleFindAllUsers,
	)

	huma.Register(
		router.API,
		huma.Operation{
			OperationID: "get-user-by-id",
			Method:      http.MethodGet,
			Path:        "/users/{id}",
			Summary:     "Get User By ID",
			Tags:        []string{"User"},
		},
		route.controller.HandleFindUserByID,
	)
}
