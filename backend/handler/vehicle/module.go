package vehicle

import "go.uber.org/fx"

var Module = fx.Module(
	"vehicle",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)

