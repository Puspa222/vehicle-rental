package service

import (
	"github.com/Puspa222/vehicle-rental/backend/service/user"
	"go.uber.org/fx"
)

var Module = fx.Options(
	user.Module,
)
