package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type User struct {
	postgres.ModelBaseWithStringID
	Email            string   `json:"email" gorm:"type:varchar(100);unique;not null"`
	Password         string   `json:"password" gorm:"type:varchar(255);not null"`
	PermanentAddress *Address `json:"permanent_address,omitempty" gorm:"foreignKey:PermanentAddressID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;"`
	FullName         string   `json:"full_name" gorm:"type:varchar(50);not null"`
	Role             string   `json:"role" gorm:"type:varchar(10);not null"`
	RefreshToken     string   `json:"refresh_token" gorm:"type:varchar(255)"`
	IsVerified       bool     `json:"is_verified" gorm:"type:boolean;default:false"`
}

func (User) TableName() string {
	return "users"
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	u.ID = id
	return nil
}
