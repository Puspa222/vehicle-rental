package pkg

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"go.uber.org/fx"
)

var Module = fx.Module("pkg",
	framework.Module,
)
