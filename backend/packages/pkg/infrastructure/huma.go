package infrastructure

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humagin"
)

type HumaRouter struct {
	huma.API
}

func NewHumaRouter(
	router *Router,
	logger framework.Logger,
) *HumaRouter {
	logger.Info("Setting up Huma Router")
	defaultConfig := huma.DefaultConfig("Sarathi", "v0.0.1")
	defaultConfig.DocsPath = "/docs"
	api := humagin.New(router.Engine, defaultConfig)

	api.OpenAPI().Info.License = &huma.License{
		Name: "MIT",
		URL:  "https://opensource.org/licenses/MIT",
	}
	api.OpenAPI().Info.Description = "Sarathi Complete API Collection."

	return &HumaRouter{
		api,
	}
}
