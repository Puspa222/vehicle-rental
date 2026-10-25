package user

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
	commonUsedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "signup-init",
			Method:      http.MethodPost,
			Path:        "/auth/signup/init",
			Summary:     "Initialize Signup and Send OTP",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleSignupInit,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "login",
			Method:      http.MethodPost,
			Path:        "/login",
			Summary:     "Login User",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleLogin,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "admin-login",
			Method:      http.MethodPost,
			Path:        "/admin-login",
			Summary:     "Admin Login",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleAdminLogin,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "logout",
			Method:      http.MethodPost,
			Path:        "/logout",
			Summary:     "Logout",
			Tags:        []string{"Authentication"},
			Middlewares: commonUsedMiddlewares,
		},
		r.controller.HandleLogout,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "refresh-token",
			Method:      http.MethodPost,
			Path:        "/refresh-token",
			Summary:     "Refresh Token",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleRefreshAccessToken,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "create-user",
			Method:      http.MethodPost,
			Path:        "/users",
			Summary:     "Create User",
			Tags:        []string{"User"},
		},
		r.controller.HandleCreateUser,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-all-users",
			Method:      http.MethodGet,
			Path:        "/users",
			Summary:     "Get All Users",
			Tags:        []string{"User"},
			Middlewares: commonUsedMiddlewares,
		},
		r.controller.HandleFindAllUsers,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-user-by-id",
			Method:      http.MethodGet,
			Path:        "/users/{id}",
			Summary:     "Get User By ID",
			Tags:        []string{"User"},
		},
		r.controller.HandleFindUserByID,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "refresh-access-token",
			Method:      http.MethodGet,
			Path:        "/refresh-access-token",
			Tags:        []string{"Authentication"},
		},
		r.controller.HandleRefreshAccessToken,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "who-am-i",
			Method:      http.MethodGet,
			Path:        "/who-am-i",
			Summary:     "Who Am I",
			Tags:        []string{"User"},
			Middlewares: commonUsedMiddlewares,
		},
		r.controller.HandleWhoAmI,
	)
}
