package business_detail

import "go.uber.org/fx"

var Module = fx.Module(
	"business_detail",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
