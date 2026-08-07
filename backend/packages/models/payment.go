package models

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type Payment struct {
	postgres.ModelBaseWithStringID
	BookingID      string `json:"booking_id" gorm:"type:varchar(16);not null"`
	UserID         string `json:"user_id" gorm:"type:varchar(16);not null"`
	PIDX           string `json:"pidx" gorm:"column:pidx;type:varchar(255);uniqueIndex;not null"`
	TransactionID  string `json:"transaction_id" gorm:"type:varchar(255)"`
	AmountPaisa    int64  `json:"amount_paisa" gorm:"not null"`
	PaymentGateway string `json:"payment_gateway" gorm:"type:varchar(50);default:'KHALTI';not null"`
	PaymentStatus  string `json:"payment_status" gorm:"type:varchar(50);default:'INITIATED';not null"` // INITIATED, COMPLETED, FAILED, CANCELED
	PaymentURL     string `json:"payment_url" gorm:"type:text"`

	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at,omitempty" gorm:"index"`

	Booking *Booking `json:"booking,omitempty" gorm:"foreignKey:BookingID;references:ID"`
	User    *User    `json:"user,omitempty" gorm:"foreignKey:UserID;references:ID"`
}

func (Payment) TableName() string {
	return "payments"
}

func (p *Payment) BeforeCreate(tx *gorm.DB) error {
	if p.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	p.ID = id
	return nil
}
