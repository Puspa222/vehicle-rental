package middlewares

import (
	"net/http"
	"strings"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/danielgtaylor/huma/v2"
)

type AuthenticationMiddleware struct {
	logger framework.Logger
}

func NewAuthenticationMiddleware(logger framework.Logger) *AuthenticationMiddleware {
	return &AuthenticationMiddleware{
		logger: logger,
	}
}

type AuthenticationMiddlewareResponse func(ctx huma.Context, next func(huma.Context))

// func (a *AuthenticationMiddleware) HandleAuthentication() AuthenticationMiddlewareResponse {
// 	return func(ctx huma.Context, next func(huma.Context)) {
// 		authHeader := ctx.Header("Authorization")
// 		a.logger.Infoln("Checking Authorization Header...")
// 		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
// 			a.logger.Errorf("Missing or invalid token!!!")
// 			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "Missing or invalid token"})
// 			return
// 		}
// 		tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
// 		claims, err := utils.VerifyToken(tokenStr, []byte(framework.GetEnv().AccessSecret))
// 		if err != nil {
// 			a.logger.Errorf("Invalid or expired token!!!")
// 			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "Invalid or expired token"})
// 			return
// 		}
// 		// set userID in context for later use
// 		ctx.AppendHeader("user_id", claims.UserID)
// 		ctx.AppendHeader("role", claims.Role)
// 		next(ctx)
// 	}
// }

func (a *AuthenticationMiddleware) HandleAuthentication() AuthenticationMiddlewareResponse {
	return func(ctx huma.Context, next func(huma.Context)) {
		authHeader := ctx.Header("Authorization")
		a.logger.Infoln("Checking Authorization Header...")

		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			a.logger.Errorf("Missing or invalid token!!!")

			ctx.SetStatus(http.StatusUnauthorized)
			ctx.SetHeader("Content-Type", "application/json")
			_, _ = ctx.BodyWriter().Write([]byte(`{
				"success": false,
				"message": "Missing or invalid token"
			}`))
			return
		}

		tokenStr := strings.TrimPrefix(authHeader, "Bearer ")

		claims, err := utils.VerifyToken(tokenStr, []byte(framework.GetEnv().AccessSecret))

		if err != nil {
			a.logger.Errorf("Invalid or expired token!!!")

			ctx.SetStatus(http.StatusUnauthorized)
			ctx.SetHeader("Content-Type", "application/json")
			_, _ = ctx.BodyWriter().Write([]byte(`{
				"success": false,
				"message": "Invalid or expired token"
			}`))
			return
		}
		if claims != nil {
			ctx = huma.WithValue(ctx, "user_id", claims.UserID)
			ctx = huma.WithValue(ctx, "role", claims.Role)
		}
		next(ctx)
	}
}
