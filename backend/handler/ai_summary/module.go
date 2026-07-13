package ai_summary

import "go.uber.org/fx"

var Module = fx.Module(
	"ai_summary",
	fx.Provide(
		NewController,
		NewRoute,
	),
	fx.Invoke(
		RegisterRoute,
	),
)
