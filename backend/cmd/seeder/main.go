package main

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type Permission struct {
	ID       string
	Role     string
	Resource string
	Action   string
}

func main() {
	dsn := "postgres://postgres:passd@localhost:5434/sarathi?sslmode=disable"
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	permissions := []Permission{
		// admin
		{Role: "admin", Resource: "vehicle", Action: "read"},
		{Role: "admin", Resource: "vehicle", Action: "delete"},
		{Role: "admin", Resource: "booking", Action: "read"},
		{Role: "admin", Resource: "business_details", Action: "read"},
		{Role: "admin", Resource: "business_details", Action: "write"},
		{Role: "admin", Resource: "business_owner_details", Action: "read"},
		{Role: "admin", Resource: "review", Action: "read"},
		{Role: "admin", Resource: "review", Action: "delete"},
		{Role: "admin", Resource: "user", Action: "read"},
		{Role: "admin", Resource: "user", Action: "write"},
		{Role: "admin", Resource: "user", Action: "delete"},
		{Role: "admin", Resource: "ai_summary", Action: "read"},
		{Role: "admin", Resource: "location", Action: "read"},

		// business_owner
		{Role: "business_owner", Resource: "vehicle", Action: "read"},
		{Role: "business_owner", Resource: "vehicle", Action: "write"},
		{Role: "business_owner", Resource: "vehicle", Action: "delete"},
		{Role: "business_owner", Resource: "booking", Action: "read"},
		{Role: "business_owner", Resource: "booking", Action: "write"},
		{Role: "business_owner", Resource: "business_details", Action: "read"},
		{Role: "business_owner", Resource: "business_details", Action: "write"},
		{Role: "business_owner", Resource: "business_owner_details", Action: "read"},
		{Role: "business_owner", Resource: "business_owner_details", Action: "write"},
		{Role: "business_owner", Resource: "review", Action: "read"},
		{Role: "business_owner", Resource: "user", Action: "read"},
		{Role: "business_owner", Resource: "ai_summary", Action: "read"},
		{Role: "business_owner", Resource: "ai_summary", Action: "write"},
		{Role: "business_owner", Resource: "location", Action: "read"},

		// customer
		{Role: "customer", Resource: "vehicle", Action: "read"},
		{Role: "customer", Resource: "booking", Action: "read"},
		{Role: "customer", Resource: "booking", Action: "write"},
		{Role: "customer", Resource: "booking", Action: "delete"},
		{Role: "customer", Resource: "business_details", Action: "read"},
		{Role: "customer", Resource: "review", Action: "read"},
		{Role: "customer", Resource: "review", Action: "write"},
		{Role: "customer", Resource: "review", Action: "delete"},
		{Role: "customer", Resource: "user", Action: "read"},
		{Role: "customer", Resource: "location", Action: "read"},
	}

	query := `
		INSERT INTO role_permissions (id, role, resource, action, created_at, updated_at) 
		VALUES ($1, $2, $3, $4, NOW(), NOW())
		ON CONFLICT (role, resource, action) DO NOTHING;
	`

	for i, p := range permissions {
		hashStr := fmt.Sprintf("%04d", i) // 4 chars
		id := fmt.Sprintf("rp_%s%s%s", p.Role[:2], p.Resource[:2], hashStr)
		if len(id) > 16 {
			id = id[:16]
		}

		result := db.Exec(query, id, p.Role, p.Resource, p.Action)
		if result.Error != nil {
			log.Fatalf("Failed to seed permission %v: %v", p, result.Error)
		}
	}

	log.Println("Successfully seeded role_permissions")
}
