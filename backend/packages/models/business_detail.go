package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type BusinessDetail struct {
	postgres.ModelBaseWithStringID

	OwnerID string `json:"owner_id" gorm:"type:varchar(16);not null"`

	BusinessName    string `json:"business_name" gorm:"type:varchar(150);not null"`
	BusinessAddress string `json:"business_address" gorm:"type:text;not null"`
	BusinessPhoto   string `json:"business_photo" gorm:"type:text"`

	Latitude  float64 `json:"latitude" gorm:"type:decimal(10,8);not null"`
	Longitude float64 `json:"longitude" gorm:"type:decimal(11,8);not null"`

	PANNumber          string `json:"pan_number" gorm:"type:varchar(50);not null"`
	RegistrationNumber string `json:"registration_number" gorm:"type:varchar(100);not null"`

	DetailsCompleted bool `json:"details_completed" gorm:"type:boolean;default:false;not null"`

	KYCStatus string `json:"kyc_status" gorm:"type:varchar(20);default:'PENDING';not null"`

	Owner BusinessOwnerDetail `json:"owner,omitempty" gorm:"foreignKey:OwnerID;references:ID"`
}

func (BusinessDetail) TableName() string {
	return "business_details"
}

func (b *BusinessDetail) BeforeCreate(tx *gorm.DB) error {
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
