package business_owner_detail

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
)

type BusinessOwnerDetailDTO struct {
	ID               string    `json:"id,omitempty"`
	UserID           string    `json:"user_id,omitempty"`
	FirstName        string    `json:"first_name"`
	MiddleName       string    `json:"middle_name,omitempty"`
	LastName         string    `json:"last_name"`
	Address          string    `json:"address"`
	ContactNumber1   string    `json:"contact_number1"`
	ContactNumber2   string    `json:"contact_number2,omitempty"`
	CitizenshipFront string    `json:"citizenship_front"`
	CitizenshipBack  string    `json:"citizenship_back"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type BusinessOwnerDetailCreateDTO struct {
	FirstName        string `json:"first_name" required:"true"`
	MiddleName       string `json:"middle_name,omitempty"`
	LastName         string `json:"last_name" required:"true"`
	Address          string `json:"address" required:"true"`
	ContactNumber1   string `json:"contact_number1" required:"true"`
	ContactNumber2   string `json:"contact_number2,omitempty"`
	CitizenshipFront string `json:"citizenship_front" required:"true"`
	CitizenshipBack  string `json:"citizenship_back" required:"true"`
}

func (b *BusinessOwnerDetailCreateDTO) ToModel(userID string) *models.BusinessOwnerDetail {
	return &models.BusinessOwnerDetail{
		UserID:           userID,
		FirstName:        b.FirstName,
		MiddleName:       b.MiddleName,
		LastName:         b.LastName,
		Address:          b.Address,
		ContactNumber1:   b.ContactNumber1,
		ContactNumber2:   b.ContactNumber2,
		CitizenshipFront: b.CitizenshipFront,
		CitizenshipBack:  b.CitizenshipBack,
	}
}

func (b *BusinessOwnerDetailDTO) FromModel(model *models.BusinessOwnerDetail) *BusinessOwnerDetailDTO {
	return &BusinessOwnerDetailDTO{
		ID:               model.ID,
		UserID:           model.UserID,
		FirstName:        model.FirstName,
		MiddleName:       model.MiddleName,
		LastName:         model.LastName,
		Address:          model.Address,
		ContactNumber1:   model.ContactNumber1,
		ContactNumber2:   model.ContactNumber2,
		CitizenshipFront: model.CitizenshipFront,
		CitizenshipBack:  model.CitizenshipBack,
		CreatedAt:        model.CreatedAt,
		UpdatedAt:        model.UpdatedAt,
	}
}
