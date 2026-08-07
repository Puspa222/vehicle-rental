package khalti

import (
	"go.uber.org/fx"
)

var Module = fx.Module(
	"infrastructure",
	fx.Options(
		fx.Provide(NewClient),
	),
)
