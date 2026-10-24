package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type BusinessAddress struct {
	postgres.ModelBaseWithStringID

	Province    string `json:"province" gorm:"type:varchar(100)"`
	District    string `json:"district" gorm:"type:varchar(100)"`
	LocalBody   string `json:"local_body" gorm:"type:varchar(100)"`
	WardNo      string `json:"ward_no" gorm:"type:varchar(15)"`
	Tole        string `json:"tole" gorm:"type:varchar(100)"`
	ZipCode     string `json:"zip_code" gorm:"type:varchar(30)"`
	LocationURL string `json:"location_url" gorm:"type:text"`

	Latitude  float64 `json:"latitude" gorm:"type:decimal(10,8);not null"`
	Longitude float64 `json:"longitude" gorm:"type:decimal(11,8);not null"`

	BusinessDetailID *string `json:"business_detail_id" gorm:"type:varchar(16)"`

	BusinessDetail *BusinessDetail `json:"business_detail,omitempty" gorm:"foreignKey:BusinessDetailID;references:ID"`
}

func (BusinessAddress) TableName() string {
	return "business_address"
}

func (b *BusinessAddress) BeforeCreate(tx *gorm.DB) error {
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
