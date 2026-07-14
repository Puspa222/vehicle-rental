package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

// AISummary stores the AI verification result for a business.
type AISummary struct {
	postgres.ModelBaseWithStringID

	BusinessID string `json:"business_id" gorm:"type:varchar(16);not null;uniqueIndex"`
	Answer     string `json:"answer"      gorm:"type:text;not null"`
	// Summary is stored as a raw JSON string (array of step objects).
	Summary string `json:"summary" gorm:"type:jsonb;not null;default:'[]'"`
}

func (AISummary) TableName() string {
	return "ai_summary"
}

func (a *AISummary) BeforeCreate(tx *gorm.DB) error {
	if a.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	a.ID = id
	return nil
}
