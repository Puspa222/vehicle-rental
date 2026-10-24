package booking

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type BookingBusinessDTO struct {
	ID            string `json:"id"`
	BusinessName  string `json:"business_name"`
	BusinessPhoto string `json:"business_photo"`
}

type BookingUserDTO struct {
	ID       string `json:"id"`
	FullName string `json:"full_name"`
	Email    string `json:"email"`
}

type BookingBaseDTO struct {
	ID                    string    `json:"id"`
	UserID                string    `json:"user_id"`
	VehicleID             string    `json:"vehicle_id"`
	BusinessID            string    `json:"business_id"`
	PickUpDate            time.Time `json:"pick_up_date"`
	ReturnDate            time.Time `json:"return_date"`
	PricingType           string    `json:"pricing_type"`
	PricePerUnit          float64   `json:"price_per_unit"`
	RentalDuration        int       `json:"rental_duration"`
	BookedVehicleQuantity int       `json:"booked_vehicle_quantity"`
	TotalCost             float64   `json:"total_cost"`
	BookingStatus         string    `json:"booking_status"`
	PaymentStatus         string    `json:"payment_status"`
	Remarks               string    `json:"remarks,omitempty"`
	CreatedAt             time.Time `json:"created_at"`
	UpdatedAt             time.Time `json:"updated_at"`
}

type CustomerBookingDTO struct {
	BookingBaseDTO
	Business BookingBusinessDTO `json:"business"`
}

type BusinessBookingDTO struct {
	BookingBaseDTO
	User BookingUserDTO `json:"user"`
}

type AdminBookingDTO struct {
	BookingBaseDTO
	User     BookingUserDTO     `json:"user"`
	Business BookingBusinessDTO `json:"business"`
}

type BookingCreateDTO struct {
	VehicleID             string    `json:"vehicle_id" required:"true"`
	PickUpDate            time.Time `json:"pick_up_date" required:"true"`
	ReturnDate            time.Time `json:"return_date" required:"true"`
	RentalDuration        int       `json:"rental_duration" required:"true"`
	BookedVehicleQuantity int       `json:"booked_vehicle_quantity" required:"true"`
	Remarks               string    `json:"remarks"`
}

type BookingFilterDTO struct {
	common.Pagination
	common.SortOrder

	BusinessID    string `query:"business_id"`
	VehicleID     string `query:"vehicle_id"`
	BookingStatus string `query:"booking_status"`
	PaymentStatus string `query:"payment_status"`
}

func (d *BookingCreateDTO) ToModel() *models.Booking {
	return &models.Booking{
		VehicleID:             d.VehicleID,
		PickUpDate:            d.PickUpDate,
		ReturnDate:            d.ReturnDate,
		RentalDuration:        d.RentalDuration,
		BookedVehicleQuantity: d.BookedVehicleQuantity,
		Remarks:               d.Remarks,
	}
}

func (d *BookingFilterDTO) ToModel() *models.FilterBooking {
	return &models.FilterBooking{
		BusinessID:    d.BusinessID,
		VehicleID:     d.VehicleID,
		BookingStatus: d.BookingStatus,
		PaymentStatus: d.PaymentStatus,
	}
}

func bookingBase(m *models.Booking) BookingBaseDTO {
	return BookingBaseDTO{
		ID:                    m.ID,
		UserID:                m.UserID,
		VehicleID:             m.VehicleID,
		BusinessID:            m.BusinessID,
		PickUpDate:            m.PickUpDate,
		ReturnDate:            m.ReturnDate,
		PricingType:           m.PricingType,
		PricePerUnit:          m.PricePerUnit,
		RentalDuration:        m.RentalDuration,
		BookedVehicleQuantity: m.BookedVehicleQuantity,
		TotalCost:             m.TotalCost,
		BookingStatus:         m.BookingStatus,
		PaymentStatus:         m.PaymentStatus,
		Remarks:               m.Remarks,
		CreatedAt:             m.CreatedAt,
		UpdatedAt:             m.UpdatedAt,
	}
}

func NewCustomerBookingDTO(m *models.Booking) CustomerBookingDTO {
	return CustomerBookingDTO{
		BookingBaseDTO: bookingBase(m),
		Business: BookingBusinessDTO{
			ID:            m.Business.ID,
			BusinessName:  m.Business.BusinessName,
			BusinessPhoto: m.Business.BusinessPhoto,
		},
	}
}

func NewBusinessBookingDTO(m *models.Booking) BusinessBookingDTO {
	return BusinessBookingDTO{
		BookingBaseDTO: bookingBase(m),
		User: BookingUserDTO{
			ID:       m.User.ID,
			FullName: m.User.FullName,
			Email:    m.User.Email,
		},
	}
}

func NewAdminBookingDTO(m *models.Booking) AdminBookingDTO {
	return AdminBookingDTO{
		BookingBaseDTO: bookingBase(m),
		User: BookingUserDTO{
			ID:       m.User.ID,
			FullName: m.User.FullName,
			Email:    m.User.Email,
		},
		Business: BookingBusinessDTO{
			ID:            m.Business.ID,
			BusinessName:  m.Business.BusinessName,
			BusinessPhoto: m.Business.BusinessPhoto,
		},
	}
}

type BookingStatusUpdateDTO struct {
	BookingStatus string `json:"booking_status" enum:"BOOKED,PICKED_UP,COMPLETED,CANCELED" required:"true"`
}

func (d *BookingStatusUpdateDTO) Validate() error {
	switch d.BookingStatus {
	case framework.BookingStatusBooked,
		framework.BookingStatusPickedUp,
		framework.BookingStatusCancelled,
		framework.BookingStatusCompleted:
		return nil
	default:
		return domainerror.ErrInvalidBookingStatus
	}
}

type BookingCreateResponseDTO struct {
	Booking    BookingBaseDTO `json:"booking"`
	PIDX       string         `json:"pidx"`
	PaymentURL string         `json:"payment_url"`
}

type PaymentVerifyDTO struct {
	PIDX string `json:"pidx" required:"true"`
}

type PaymentVerifyResponseDTO struct {
	Message       string         `json:"message"`
	PaymentStatus string         `json:"payment_status"`
	BookingStatus string         `json:"booking_status"`
	Booking       BookingBaseDTO `json:"booking"`
}
