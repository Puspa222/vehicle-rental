package infrastructure

import (
	sentrygin "github.com/getsentry/sentry-go/gin"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

type Router struct {
	Engine *gin.Engine
}

func NewRouter() *Router {

	engine := gin.Default()

	engine.Use(cors.New(cors.Config{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{
			"GET",
			"POST",
			"PUT",
			"PATCH",
			"DELETE",
			"OPTIONS",
		},
		AllowHeaders:     []string{"*"},
		AllowCredentials: true,
	}))
	engine.Use(sentrygin.New(sentrygin.Options{
		Repanic: true,
	}))

	return &Router{
		Engine: engine,
	}
}
