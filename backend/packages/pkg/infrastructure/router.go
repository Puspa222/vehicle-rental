package infrastructure

import (
	"time"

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
		AllowOrigins: []string{
			"http://localhost:8081",
			"http://localhost:3000", //web
			"http://localhost:3001", //web
			"http://localhost:19006",
			"http://192.168.1.15:8081", // Replace with your PC IP if needed
			"http://localhost:5173",    // Admin dashboard
		},
		AllowMethods: []string{
			"GET",
			"POST",
			"PUT",
			"PATCH",
			"DELETE",
			"OPTIONS",
		},
		AllowHeaders: []string{
			"Origin",
			"Content-Type",
			"Accept",
			"Authorization",
			"X-Resource-Id",
		},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	engine.Use(sentrygin.New(sentrygin.Options{
		Repanic: true,
	}))

	return &Router{
		Engine: engine,
	}
}
