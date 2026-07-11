package common

import "go.uber.org/fx"

var Module = fx.Module("common",
	fx.Options(
		fx.Provide(NewCSVReader),
	))
