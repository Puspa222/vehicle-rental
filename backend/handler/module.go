package handler

import (
	"github.com/Puspa222/vehicle-rental/backend/handler/ai_summary"
	"github.com/Puspa222/vehicle-rental/backend/handler/booking"
	"github.com/Puspa222/vehicle-rental/backend/handler/business_detail"
	"github.com/Puspa222/vehicle-rental/backend/handler/business_owner_detail"
	"github.com/Puspa222/vehicle-rental/backend/handler/google_oauth"
	"github.com/Puspa222/vehicle-rental/backend/handler/health"
	"github.com/Puspa222/vehicle-rental/backend/handler/location"
	"github.com/Puspa222/vehicle-rental/backend/handler/review"
	"github.com/Puspa222/vehicle-rental/backend/handler/user"
	"github.com/Puspa222/vehicle-rental/backend/handler/vehicle"
	"go.uber.org/fx"
)

var Module = fx.Options(
	health.Module,
	user.Module,
	booking.Module,
	business_owner_detail.Module,
	business_detail.Module,
	location.Module,
	vehicle.Module,
	ai_summary.Module,
	review.Module,
	google_oauth.Module,
)

