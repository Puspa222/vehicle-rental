package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type Review struct {
	postgres.ModelBaseWithStringID
	UserID     string  `json:"user_id" gorm:"type:varchar(16);not null"`
	BusinessID string  `json:"business_id" gorm:"type:varchar(16);not null"`
	Rating     int16   `json:"rating" gorm:"type:smallint;not null"`
	Review     *string `json:"review" gorm:"type:text"`

	User     User           `json:"user,omitempty" gorm:"foreignKey:UserID;references:ID"`
	Business BusinessDetail `json:"business,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
}

func (Review) TableName() string {
	return "reviews"
}

func (r *Review) BeforeCreate(tx *gorm.DB) error {
	if r.ID != "" {
		return nil
	}

	id, err := common.GenerateID()
	if err != nil {
		return err
	}

	r.ID = id
	return nil
}
