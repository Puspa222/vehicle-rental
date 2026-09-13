package middlewares

import "go.uber.org/fx"

var Module = fx.Module(
	"middlewares",
	fx.Options(
		fx.Provide(NewAuthenticationMiddleware),
		fx.Provide(NewCommonMiddleware),
		fx.Provide(NewAuthorizationMiddleware),
		fx.Provide(NewRateLimitingMiddleware),
	),
)
