package repository

import "go.uber.org/fx"

var Module = fx.Module(
	"repository",

	fx.Provide(
		NewAuthorizationRepository,
		NewBusinessOwnerDetailRepository,
		NewBusinessDetailRepository,
		NewLocationRepository,
		NewUserRepository,
		NewVehicleRepository,
		NewAISummaryRepository,
	),
)

