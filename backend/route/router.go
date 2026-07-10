package route

import (
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humagin"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

type Router struct {
	Engine *gin.Engine
	API    huma.API
}

func NewRouter() *Router {

	engine := gin.Default()

	engine.Use(cors.New(cors.Config{
		AllowOrigins: []string{
			"http://localhost:8081",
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
		},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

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
