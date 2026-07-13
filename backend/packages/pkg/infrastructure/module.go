package infrastructure

import (
	"go.uber.org/fx"
)

var Module = fx.Module(
	"infrastructure",
	fx.Options(
		fx.Provide(NewRouter),
		fx.Provide(NewCloudinary),
		fx.Provide(NewHumaRouter),
	),
)
