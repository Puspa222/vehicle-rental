package review

import "go.uber.org/fx"

var Module = fx.Module(
	"review_service",
	fx.Provide(
		NewService,
	),
)
