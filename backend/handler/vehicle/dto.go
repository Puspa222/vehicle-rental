package vehicle

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"gorm.io/datatypes"
)

type VehicleDTO struct {
	ID              string   `json:"id"`
	Type            string   `json:"type"`
	FuelType        string   `json:"fuel_type"`
	Photos          []string `json:"photos"`
	TotalNumber     int      `json:"total_number"`
	AvailableNumber int      `json:"available_number"`
	Company         string   `json:"company"`
	Model           string   `json:"model"`
	PricingType     string   `json:"pricing_type"`
	Amount          int      `json:"amount"`
	Note            string   `json:"note"`
	BusinessID      string   `json:"business_id,omitempty"`
}

type VehicleCreateDTO struct {
	Type            string   `json:"type" required:"true"`
	FuelType        string   `json:"fuel_type" required:"true"`
	Photos          []string `json:"photos" required:"true"`
	TotalNumber     int      `json:"total_number" required:"true"`
	AvailableNumber int      `json:"available_number" required:"true"`
	Company         string   `json:"company" required:"true"`
	Model           string   `json:"model" required:"true"`
	PricingType     string   `json:"pricing_type" required:"true"`
	Amount          int      `json:"amount" required:"true"`
	Note            string   `json:"note"`
}

type VehicleUpdateDTO struct {
	Type            string   `json:"type" required:"true"`
	FuelType        string   `json:"fuel_type" required:"true"`
	Photos          []string `json:"photos" required:"true"`
	TotalNumber     int      `json:"total_number" required:"true"`
	AvailableNumber int      `json:"available_number" required:"true"`
	Company         string   `json:"company" required:"true"`
	Model           string   `json:"model" required:"true"`
	PricingType     string   `json:"pricing_type" required:"true"`
	Amount          int      `json:"amount" required:"true"`
	Note            string   `json:"note"`
}

type VehicleAvailabilityUpdateDTO struct {
	AvailableNumber int `json:"available_number" required:"true"`
}

type VehicleFilterDTO struct {
	common.Pagination
	common.SortOrder
	Type        string `query:"type"`
	FuelType    string `query:"fuel_type"`
	Company     string `query:"company"`
	Model       string `query:"model"`
	PricingType string `query:"pricing_type"`
	BusinessID  string `query:"business_id"`
}

func (d *VehicleFilterDTO) ToModel() *models.FilterVehicle {
	return &models.FilterVehicle{
		BusinessID:  d.BusinessID,
		Type:        d.Type,
		FuelType:    d.FuelType,
		Company:     d.Company,
		Model:       d.Model,
		PricingType: d.PricingType,
	}
}

func (d *VehicleCreateDTO) ToModel() *models.Vehicle {
	return &models.Vehicle{
		Type:            d.Type,
		FuelType:        d.FuelType,
		Photos:          datatypes.NewJSONSlice(d.Photos),
		TotalNumber:     d.TotalNumber,
		AvailableNumber: d.AvailableNumber,
		Company:         d.Company,
		Model:           d.Model,
		PricingType:     d.PricingType,
		Amount:          d.Amount,
		Note:            d.Note,
	}
}

func (d *VehicleUpdateDTO) ToModel() *models.Vehicle {
	return &models.Vehicle{
		Type:            d.Type,
		FuelType:        d.FuelType,
		Photos:          datatypes.NewJSONSlice(d.Photos),
		TotalNumber:     d.TotalNumber,
		AvailableNumber: d.AvailableNumber,
		Company:         d.Company,
		Model:           d.Model,
		PricingType:     d.PricingType,
		Amount:          d.Amount,
		Note:            d.Note,
	}
}

func (d *VehicleDTO) FromModel(model *models.Vehicle) *VehicleDTO {

	return &VehicleDTO{
		ID:              model.ID,
		BusinessID:      utils.SafeDeref(model.BusinessID),
		Type:            model.Type,
		FuelType:        model.FuelType,
		Photos:          []string(model.Photos),
		TotalNumber:     model.TotalNumber,
		AvailableNumber: model.AvailableNumber,
		Company:         model.Company,
		Model:           model.Model,
		PricingType:     model.PricingType,
		Amount:          model.Amount,
		Note:            model.Note,
	}
}
