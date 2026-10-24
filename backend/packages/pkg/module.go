package pkg

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/email"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/khalti"
	"go.uber.org/fx"
)

var Module = fx.Module(
	"pkg",
	email.Module,
	framework.Module,
	infrastructure.Module,
	common.Module,
	khalti.Module,
)
