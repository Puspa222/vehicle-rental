package location

import "go.uber.org/fx"

var Module = fx.Module("locations_rest",
	fx.Provide(NewController, NewRoute),
	fx.Invoke(RegisterRoute),
)
