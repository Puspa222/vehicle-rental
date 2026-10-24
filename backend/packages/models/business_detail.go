package models

import (
	"strings"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type BusinessDetail struct {
	postgres.ModelBaseWithStringID

	OwnerID string `json:"owner_id" gorm:"type:varchar(16);not null"`

	BusinessName  string           `json:"business_name" gorm:"type:varchar(150);not null"`
	BusinessPhoto string           `json:"business_photo" gorm:"type:text"`
	Address       *BusinessAddress `json:"address,omitempty" gorm:"foreignKey:BusinessDetailID;references:ID"`

	PANNumber          string `json:"pan_number" gorm:"type:varchar(50);not null"`
	RegistrationNumber string `json:"registration_number" gorm:"type:varchar(100);not null"`

	PANPhoto          string `json:"pan_photo" gorm:"type:text"`
	RegistrationPhoto string `json:"registration_photo" gorm:"type:text"`

	DetailsCompleted bool `json:"details_completed" gorm:"type:boolean;default:false;not null"`

	KYCStatus string `json:"kyc_status" gorm:"type:varchar(20);default:'PENDING';not null"`

	AverageRating float64 `json:"average_rating" gorm:"type:numeric(3,2);default:0.00;not null"`
	TotalReviews  int     `json:"total_reviews" gorm:"type:integer;default:0;not null"`

	Owner    BusinessOwnerDetail `json:"owner,omitempty" gorm:"foreignKey:OwnerID;references:ID"`
	Vehicles []Vehicle           `json:"vehicles,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
}

func (BusinessDetail) TableName() string {
	return "business_details"
}

func (b *BusinessDetail) BeforeCreate(tx *gorm.DB) error {
	if b.ID != "" {
		return nil
	}

	id, err := common.GenerateID()
	if err != nil {
		return err
	}

	b.ID = id
	return nil
}

type FilterBusinessDetail struct {
	common.SortOrder
	common.Pagination
	ID               string  `query:"id"`
	OwnerID          string  `query:"owner_id"`
	BusinessName     string  `query:"business_name"`
	Province         string  `query:"province"`
	District         string  `query:"district"`
	LocalBody        string  `query:"local_body"`
	KYCStatus        string  `query:"kyc_status"`
	DetailsCompleted *bool   `query:"details_completed"`
	Latitude         float64 `query:"latitude"`
	Longitude        float64 `query:"longitude"`
	RadiusKm         float64 `query:"radius_km"`
}

func (f FilterBusinessDetail) HasNearby() bool {
	return f.Latitude != 0 && f.Longitude != 0
}

func (f FilterBusinessDetail) GetOrderBy() string {
	switch f.SortOrder.OrderBy {
	case "business_name":
		return "business_name"
	case "kyc_status":
		return "kyc_status"
	case "created_at":
		return "created_at"
	case "updated_at":
		return "updated_at"
	default:
		return "updated_at"
	}
}

func (f FilterBusinessDetail) GetQuery(query *gorm.DB) (*gorm.DB, error) {
	if f.ID != "" {
		query = query.Where("business_details.id = ?", f.ID)
	}

	if f.OwnerID != "" {
		query = query.Where("business_details.owner_id = ?", f.OwnerID)
	}

	if strings.TrimSpace(f.BusinessName) != "" {
		query = query.Where(
			"business_details.business_name ILIKE ?",
			"%"+strings.TrimSpace(f.BusinessName)+"%",
		)
	}

	if f.KYCStatus != "" {
		query = query.Where("business_details.kyc_status = ?", f.KYCStatus)
	}

	if f.DetailsCompleted != nil {
		query = query.Where("business_details.details_completed = ?", *f.DetailsCompleted)
	}

	// Join address table when address or nearby filters are used.
	if strings.TrimSpace(f.Province) != "" ||
		strings.TrimSpace(f.District) != "" ||
		strings.TrimSpace(f.LocalBody) != "" ||
		f.HasNearby() {

		query = query.Joins(
			"LEFT JOIN business_address ON business_address.business_detail_id = business_details.id AND business_address.deleted_at IS NULL",
		)

		if strings.TrimSpace(f.Province) != "" {
			query = query.Where(
				"business_address.province ILIKE ?",
				"%"+strings.TrimSpace(f.Province)+"%",
			)
		}

		if strings.TrimSpace(f.District) != "" {
			query = query.Where(
				"business_address.district ILIKE ?",
				"%"+strings.TrimSpace(f.District)+"%",
			)
		}

		if strings.TrimSpace(f.LocalBody) != "" {
			query = query.Where(
				"business_address.local_body ILIKE ?",
				"%"+strings.TrimSpace(f.LocalBody)+"%",
			)
		}
	}

	if f.HasNearby() {
		query = query.Where("NOT (business_address.latitude = 0 AND business_address.longitude = 0)")
		if f.RadiusKm > 0 {
			query = query.Where(
				haversineSQL+" <= ?",
				f.Latitude,
				f.Longitude,
				f.Latitude,
				f.RadiusKm,
			)
		}
	}

	return query, nil
}

const haversineSQL = `(6371 * acos(LEAST(1.0, GREATEST(-1.0,
	cos(radians(?)) * cos(radians(business_address.latitude)) *
	cos(radians(business_address.longitude) - radians(?)) +
	sin(radians(?)) * sin(radians(business_address.latitude))
))))`

func (f FilterBusinessDetail) DistanceOrderExpr() (string, []interface{}) {
	return haversineSQL + " ASC", []interface{}{f.Latitude, f.Longitude, f.Latitude}
}
