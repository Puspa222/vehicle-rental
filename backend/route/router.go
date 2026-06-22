package route

import (
	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humagin"
	"github.com/gin-gonic/gin"
)

type Router struct {
	Engine *gin.Engine
	API    huma.API
}

func NewRouter() *Router {

	engine := gin.Default()

	api := humagin.New(
		engine,
		huma.DefaultConfig(
			"My API",
			"1.0.0",
		),
	)

	return &Router{
		Engine: engine,
		API:    api,
	}
}
