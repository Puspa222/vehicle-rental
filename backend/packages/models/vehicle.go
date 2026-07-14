package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/datatypes"
	"gorm.io/gorm"
)

type Vehicle struct {
	postgres.ModelBaseWithStringID
	Type            string                      `json:"type" gorm:"type:varchar(50);not null"`
	FuelType        string                      `json:"fuel_type" gorm:"type:varchar(50);not null"`
	Photos          datatypes.JSONSlice[string] `json:"photos"`
	TotalNumber     int                         `json:"total_number"`
	AvailableNumber int                         `json:"available_number"`
	Company         string                      `json:"company" gorm:"type:varchar(100)"`
	Model           string                      `json:"model" gorm:"type:varchar(100)"`
	PricingType     string                      `json:"pricing_type" gorm:"type:varchar(100)"`
	Amount          int                         `json:"amount" gorm:"not null"`
	Note            string                      `json:"note" gorm:"type:text"`

	BusinessID *string `json:"business_id" gorm:"type:varchar(16)"`
	// BusinessOwnerID *string         `json:"business_owner_id"`
	Business *BusinessDetail `json:"business,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
}

func (Vehicle) TableName() string {
	return "vehicle"
}

func (v *Vehicle) BeforeCreate(tx *gorm.DB) error {
	if v.ID != "" {
		return nil
	}

	id, err := common.GenerateID()
	if err != nil {
		return err
	}

	v.ID = id
	return nil
}

type FilterVehicle struct {
	BusinessID  string `query:"business_id"`
	Type        string `query:"type"`
	FuelType    string `query:"fuel_type"`
	Company     string `query:"company"`
	Model       string `query:"model"`
	PricingType string `query:"pricing_type"`

	OrderBy string `query:"order_by"`
	AscDesc string `query:"asc_desc"`
}

func (f FilterVehicle) GetOrderBy() string {
	switch f.OrderBy {
	case "type":
		return "type"
	case "company":
		return "company"
	case "model":
		return "model"
	case "amount":
		return "amount"
	case "created_at":
		return "created_at"
	default:
		return "created_at"
	}
}

func (f FilterVehicle) GetAscDesc() string {
	if f.AscDesc == "ASC" {
		return "ASC"
	}
	return "DESC"
}

func (f FilterVehicle) GetQuery(query *gorm.DB) (*gorm.DB, error) {
	if f.BusinessID != "" {
		query = query.Where("business_id = ?", f.BusinessID)
	}

	if f.Type != "" {
		query = query.Where("type = ?", f.Type)
	}

	if f.FuelType != "" {
		query = query.Where("fuel_type = ?", f.FuelType)
	}

	if f.Company != "" {
		query = query.Where("company ILIKE ?", "%"+f.Company+"%")
	}

	if f.Model != "" {
		query = query.Where("model ILIKE ?", "%"+f.Model+"%")
	}

	if f.PricingType != "" {
		query = query.Where("pricing_type = ?", f.PricingType)
	}

	return query, nil
}
