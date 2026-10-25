package models

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"gorm.io/gorm"
)

type ForgotPassword struct {
	ID        string    `json:"id" gorm:"primaryKey;type:varchar(16)"`
	Email     string    `json:"email" gorm:"type:varchar(100);not null"`
	OTPHash   string    `json:"otp_hash" gorm:"type:varchar(255);not null"`
	ExpiresAt time.Time `json:"expires_at"`
}

func (ForgotPassword) TableName() string {
	return "forgot_password"
}

func (s *ForgotPassword) BeforeCreate(tx *gorm.DB) error {
	if s.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	s.ID = id
	return nil
}
