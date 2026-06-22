package model

import "time"

type User struct {
	ID        string    `gorm:"type:uuid;default:gen_random_uuid();primaryKey"`
	Name      string
	Email     string    `gorm:"unique"`
	CreatedAt time.Time
}