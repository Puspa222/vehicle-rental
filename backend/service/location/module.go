package location

import "go.uber.org/fx"

var Module = fx.Module("location",
	fx.Options(
		fx.Provide(
			NewService,
		),
	),
)
