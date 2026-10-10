package models

import (
	"strings"
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type Booking struct {
	postgres.ModelBaseWithStringID
	UserID     string    `json:"user_id" gorm:"type:varchar(16);not null"`
	VehicleID  string    `json:"vehicle_id" gorm:"type:varchar(16);not null"`
	BusinessID string    `json:"business_id" gorm:"type:varchar(16);not null"`
	PickUpDate time.Time `json:"pick_up_date" gorm:"type:timestamptz;not null"`
	ReturnDate time.Time `json:"return_date" gorm:"type:timestamptz;not null"`

	PricingType  string  `json:"pricing_type" gorm:"type:varchar(20);not null"`
	PricePerUnit float64 `json:"price_per_unit" gorm:"type:numeric(10,2);not null"`

	RentalDuration        int `json:"rental_duration" gorm:"not null"`
	BookedVehicleQuantity int `json:"booked_vehicle_quantity" gorm:"default:1;not null"`

	TotalCost float64 `json:"total_cost" gorm:"type:numeric(10,2);not null"`

	BookingStatus string `json:"booking_status" gorm:"type:varchar(20);default:'BOOKED';not null"`
	PaymentStatus string `json:"payment_status" gorm:"type:varchar(20);default:'UNPAID';not null"`

	Remarks string `json:"remarks,omitempty" gorm:"type:text"`

	User     *User           `json:"user,omitempty" gorm:"foreignKey:UserID;references:ID"`
	Vehicle  *Vehicle        `json:"vehicle,omitempty" gorm:"foreignKey:VehicleID;references:ID"`
	Business *BusinessDetail `json:"business,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
}

func (Booking) TableName() string {
	return "booking"
}

func (b *Booking) BeforeCreate(tx *gorm.DB) error {
	if b.ID != "" {
		return nil
	}

	id, err := common.GenerateID()
	if err != nil {
		return err
	}

	b.ID = id
	return nil
}

type FilterBooking struct {
	common.Pagination
	common.SortOrder

	UserID     string
	BusinessID string
	VehicleID  string

	BookingStatus string
	PaymentStatus string
}

func (f FilterBooking) GetOrderBy() string {

	switch f.SortOrder.OrderBy {

	case "created_at":
		return "created_at"

	case "pickup_date":
		return "pick_up_date"

	case "return_date":
		return "return_date"

	default:
		return "created_at"
	}
}

func (f FilterBooking) GetQuery(
	query *gorm.DB,
) (*gorm.DB, error) {

	if f.UserID != "" {
		query = query.Where("user_id = ?", f.UserID)
	}

	if f.BusinessID != "" {
		query = query.Where("business_id = ?", f.BusinessID)
	}

	if f.VehicleID != "" {
		query = query.Where("vehicle_id = ?", f.VehicleID)
	}

	if strings.TrimSpace(f.BookingStatus) != "" {
		query = query.Where("booking_status = ?", f.BookingStatus)
	}

	if strings.TrimSpace(f.PaymentStatus) != "" {
		query = query.Where("payment_status = ?", f.PaymentStatus)
	} else if strings.TrimSpace(f.BookingStatus) == "" {
		// Default query: do not show unverified/unpaid abandoned pending bookings
		query = query.Where("NOT (booking_status = ? AND payment_status = ?)", framework.BookingStatusPending, framework.PaymentStatusUnpaid)
	}

	return query, nil
}

type BookingSummaryDTO struct {
	Booked    int64 `json:"booked"`
	PickedUp  int64 `json:"picked_up"`
	Completed int64 `json:"completed"`
	Total     int64 `json:"total"`
}
