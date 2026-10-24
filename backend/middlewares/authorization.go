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

var ResourceMap = map[string]string{
	"bk_99x": "booking",
	"vh_88y": "vehicle",
	"bd_77z": "business_details",
	"bo_66a": "business_owner_details",
	"rv_55b": "review",
	"us_44c": "user",
	"as_33d": "ai_summary",
	"lc_22e": "location",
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
		obfuscatedResource := ctx.Header(common.ResourceIDHeader)
		if obfuscatedResource == "" {
			ctx.SetStatus(http.StatusBadRequest)
			_, _ = ctx.BodyWriter().Write([]byte(`{"success": false, "message": "Missing resource header"}`))
			return
		}

		internalResource, ok := ResourceMap[obfuscatedResource]
		if !ok {
			ctx.SetStatus(http.StatusBadRequest)
			_, _ = ctx.BodyWriter().Write([]byte(`{"success": false, "message": "Invalid resource header"}`))
			return
		}

		role := common.GetUserRoleFromContext(ctx.Context())
		if !a.service.HasPermission(
			role,
			internalResource,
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
