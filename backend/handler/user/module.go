package user

import "go.uber.org/fx"

var Module = fx.Module(
	"user",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
