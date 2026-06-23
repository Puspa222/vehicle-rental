package model

import "time"

type Appointment struct {
	ID        string `gorm:"type:uuid;default:gen_random_uuid();primaryKey"`
	Title     string
	CreatedAt time.Time
}
