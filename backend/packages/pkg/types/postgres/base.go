package postgres

import (
	"time"

	"gorm.io/gorm"
)

type ModelBaseWithStringID struct {
	ID        string         `json:"id" gorm:"primaryKey;type:varchar(16)"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at,omitempty" gorm:"index"`
}

type ModelBaseWithOutDeletedAt struct {
	ID        string    `json:"id" gorm:"primaryKey;type:varchar(16)"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
