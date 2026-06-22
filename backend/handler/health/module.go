package health

import "go.uber.org/fx"

var Module = fx.Module(
	"health",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
