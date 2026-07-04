package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type Address struct {
	postgres.ModelBaseWithStringID
	Province    string  `json:"province" gorm:"type:varchar(100)"`
	District    string  `json:"district" gorm:"type:varchar(100)"`
	LocalBody   string  `json:"local_body" gorm:"type:varchar(100)"`
	WardNo      string  `json:"ward_no" gorm:"type:varchar(15)"`
	Tole        string  `json:"tole" gorm:"type:varchar(100)"`
	ZipCode     string  `json:"zip_code" gorm:"type:varchar(30)"`
	Type        string  `json:"type" gorm:"type:varchar(10)"`
	UserID      *string `json:"user_id" gorm:"type:varchar(16)"`
	UserAccount User    `json:"user_account,omitempty" gorm:"foreignKey:UserID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"`
}

func (Address) TableName() string {
	return "addresses"
}

// BeforeCreate run this before creating address
func (d *Address) BeforeCreate(tx *gorm.DB) error {
	if d.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	d.ID = id
	return nil
}
