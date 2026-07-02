package middlewares

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/service/authorization"
	"github.com/danielgtaylor/huma/v2"
)

type AuthorizationMiddleware struct {
	service *authorization.Service
}

func NewAuthorizationMiddleware(
	service *authorization.Service,
) *AuthorizationMiddleware {

	return &AuthorizationMiddleware{
		service: service,
	}
}

var methodToActionMap = map[string]string{
	"GET":    "read",
	"POST":   "write",
	"PUT":    "write",
	"DELETE": "delete",
	"PATCH":  "write",
}

type AuthorizationMiddlewareResponse func(ctx huma.Context, next func(huma.Context))

func (a *AuthorizationMiddleware) HandleAuthorization() AuthorizationMiddlewareResponse {
	return func(ctx huma.Context, next func(huma.Context)) {
		action, exists := methodToActionMap[ctx.Method()]
		if !exists {
			// If someone sends an odd HTTP method, block them completely
			ctx.SetStatus(http.StatusMethodNotAllowed)
			_, _ = ctx.BodyWriter().Write([]byte(`{"success": false, "message": "Unsupported HTTP method"}`))
			return
		}
		resource := ctx.Header(common.ResourceIDHeader)
		if resource == "" {
			ctx.SetStatus(http.StatusBadRequest)
			_, _ = ctx.BodyWriter().Write([]byte(`{"success": false, "message": "Missing resource header"}`))
			return
		}
		role := common.GetUserRoleFromContext(ctx.Context())
		if !a.service.HasPermission(
			role,
			resource,
			action,
		) {
			ctx.SetStatus(http.StatusForbidden)
			_, _ = ctx.BodyWriter().Write([]byte(`{
			"success": false,
			"message": "Permission denied"
			}`))
			return
		}

		next(ctx)
	}
}
