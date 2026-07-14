package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type BusinessOwnerDetail struct {
	postgres.ModelBaseWithStringID

	UserID     string `json:"user_id" gorm:"type:varchar(16);not null;unique"`
	FirstName  string `json:"full_name" gorm:"type:varchar(50);not null"`
	MiddleName string `json:"middle_name" gorm:"type:varchar(50)"`
	LastName   string `json:"last_name" gorm:"type:varchar(50);not null"`

	Address          string `json:"address" gorm:"type:text"`
	ContactNumber1   string `json:"contact_number1" gorm:"type:varchar(20)"`
	ContactNumber2   string `json:"contact_number2" gorm:"type:varchar(20)"`
	CitizenshipFront string `json:"citizenship_front" gorm:"type:text"`
	CitizenshipBack  string `json:"citizenship_back" gorm:"type:text"`

	User           User `json:"user,omitempty" gorm:"foreignKey:UserID;references:ID"`
}

func (BusinessOwnerDetail) TableName() string {
	return "business_owner_details"
}

func (b *BusinessOwnerDetail) BeforeCreate(tx *gorm.DB) error {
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
