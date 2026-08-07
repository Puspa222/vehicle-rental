package review

import "go.uber.org/fx"

var Module = fx.Module(
	"review_handler",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
