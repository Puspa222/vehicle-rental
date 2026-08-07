package repository

import "go.uber.org/fx"

var Module = fx.Module(
	"repository",

	fx.Provide(
		NewAuthorizationRepository,
		NewBusinessOwnerDetailRepository,
		NewBusinessDetailRepository,
		NewBookingRepository,
		NewLocationRepository,
		NewUserRepository,
		NewVehicleRepository,
		NewAISummaryRepository,
		NewPaymentRepository,
		NewReviewRepository,
	),
)
