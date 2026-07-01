package authorization

import (
	"context"

	"go.uber.org/fx"
)

var Module = fx.Module(
	"authorization_service",
	fx.Provide(
		NewService,
	),
	fx.Invoke(
		RegisterHooks,
	),
)

func RegisterHooks(
	lifecycle fx.Lifecycle,
	service *Service,
) {
	lifecycle.Append(fx.Hook{
		OnStart: func(ctx context.Context) error {
			return service.LoadPermissions(ctx)
		},
	})
}
