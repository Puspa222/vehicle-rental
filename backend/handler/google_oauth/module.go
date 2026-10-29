package google_oauth

import "go.uber.org/fx"

var Module = fx.Module(
	"google_oauth",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
