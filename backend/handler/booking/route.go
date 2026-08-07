package booking

import (
	"net/http"

	"github.com/Puspa222/vehicle-rental/backend/middlewares"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/infrastructure"
	"github.com/danielgtaylor/huma/v2"
)

type Route struct {
	controller       *Controller
	humaRouter       *infrastructure.HumaRouter
	commonMiddleware *middlewares.CommonMiddleware
}

func NewRoute(
	controller *Controller,
	humaRouter *infrastructure.HumaRouter,
	commonMiddleware *middlewares.CommonMiddleware,
) *Route {

	return &Route{
		controller:       controller,
		humaRouter:       humaRouter,
		commonMiddleware: commonMiddleware,
	}
}

func RegisterRoute(
	r *Route,
) {

	protectedMiddlewares := r.commonMiddleware.GetProtectedMiddleware()

	tags := []string{"Booking"}

	// Customer Create Booking
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "create-booking",
			Method:      http.MethodPost,
			Path:        "/bookings",
			Summary:     "Create Booking",
			Description: "Creates a booking for a vehicle.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCreateBooking,
	)

	// Customer My Bookings
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "my-bookings",
			Method:      http.MethodGet,
			Path:        "/bookings",
			Summary:     "Get My Bookings",
			Description: "Returns bookings created by authenticated customer.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleMyBookings,
	)

	// Get Booking By ID
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "get-booking-by-id",
			Method:      http.MethodGet,
			Path:        "/bookings/{id}",
			Summary:     "Get Booking By ID",
			Description: "Returns booking details.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleGetBookingByID,
	)

	// Business Owner Bookings
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "business-bookings",
			Method:      http.MethodGet,
			Path:        "/business/bookings",
			Summary:     "Get Business Bookings",
			Description: "Returns bookings for authenticated business owner vehicles.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleBusinessBookings,
	)

	// Admin All Bookings
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "admin-bookings",
			Method:      http.MethodGet,
			Path:        "/admin/bookings",
			Summary:     "Get All Bookings",
			Description: "Returns all bookings.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleAdminBookings,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "booking-count",
			Method:      http.MethodGet,
			Path:        "/bookings/count",
			Summary:     "Booking Count",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleCustomerBookingSummary,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "business-booking-count",
			Method:      http.MethodGet,
			Path:        "/business/bookings/count",
			Summary:     "Business Booking Count",
			Description: "Returns booking counts by status for the authenticated business.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleBusinessBookingSummary,
	)

	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "admin-booking-count",
			Method:      http.MethodGet,
			Path:        "/admin/bookings/count",
			Summary:     "Admin Booking Count",
			Description: "Returns booking counts by status for all bookings.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleAdminBookingSummary,
	)
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "update-booking-status",
			Method:      http.MethodPatch,
			Path:        "/business/bookings/{id}/status",
			Summary:     "Update Booking Status",
			Description: "Updates the status of a booking",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleUpdateBookingStatus,
	)

	// Verify Khalti Payment
	huma.Register(
		r.humaRouter.API,
		huma.Operation{
			OperationID: "verify-payment",
			Method:      http.MethodPost,
			Path:        "/bookings/verify-payment",
			Summary:     "Verify Payment",
			Description: "Verifies Khalti payment status via lookup API and confirms the booking.",
			Tags:        tags,
			Middlewares: protectedMiddlewares,
		},
		r.controller.HandleVerifyPayment,
	)
}
