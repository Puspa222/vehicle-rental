package service

import (
	"github.com/Puspa222/vehicle-rental/backend/service/ai_summary"
	"github.com/Puspa222/vehicle-rental/backend/service/authorization"
	"github.com/Puspa222/vehicle-rental/backend/service/business_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/business_owner_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/location"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
	"github.com/Puspa222/vehicle-rental/backend/service/vehicle"
	"go.uber.org/fx"
)

var Module = fx.Options(
	authorization.Module,
	business_detail.Module,
	business_owner_detail.Module,
	location.Module,
	vehicle.Module,
	authorization.Module,
	business_owner_detail.Module,
	business_detail.Module,
	location.Module,
	vehicle.Module,
	ai_summary.Module,
)
