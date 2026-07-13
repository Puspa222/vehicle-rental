package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/Puspa222/vehicle-rental/backend/database"
	"github.com/Puspa222/vehicle-rental/backend/handler"
	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/Puspa222/vehicle-rental/backend/repository"
	"github.com/Puspa222/vehicle-rental/backend/service"
	"go.uber.org/fx"
)

func main() {

	app := fx.New(

		fx.Provide(
			database.NewDatabase,
		),

		middlewares.Module,
		pkg.Module,

		handler.Module,
		service.Module,
		repository.Module,

		fx.Invoke(StartServer),
	)

	app.Run()
}

func StartServer(
	lifecycle fx.Lifecycle,
	router *infrastructure.Router,
) {

	server := &http.Server{
		Addr:    ":8080",
		Handler: router.Engine,
	}

	lifecycle.Append(fx.Hook{

		OnStart: func(ctx context.Context) error {

			go func() {

				log.Println("Server running on :8080")

				if err := server.ListenAndServe(); err != nil &&
					err != http.ErrServerClosed {

					log.Fatal(err)
				}
			}()

			return nil
		},

		OnStop: func(ctx context.Context) error {

			ctx, cancel := context.WithTimeout(
				ctx,
				5*time.Second,
			)

			defer cancel()

			return server.Shutdown(ctx)
		},
	})
}
