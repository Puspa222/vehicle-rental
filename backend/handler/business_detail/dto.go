package business_detail

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/models/enum"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type BusinessAddressDTO struct {
	ID          string   `json:"id,omitempty"`
	Province    string   `json:"province" required:"true"`
	District    string   `json:"district" required:"true"`
	LocalBody   string   `json:"local_body" required:"true"`
	WardNo      string   `json:"ward_no" required:"true"`
	Tole        string   `json:"tole" required:"true"`
	ZipCode     string   `json:"zip_code" required:"true"`
	Latitude    float64  `json:"latitude" required:"true"`
	Longitude   float64  `json:"longitude" required:"true"`
	LocationURL string   `json:"location_url" required:"true"`
	DistanceKm  *float64 `json:"distance_km,omitempty"`
}

type BusinessDetailDTO struct {
	ID                 string              `json:"id,omitempty"`
	OwnerID            string              `json:"owner_id,omitempty"`
	BusinessName       string              `json:"business_name"`
	BusinessPhoto      string              `json:"business_photo,omitempty"`
	PANPhoto           string              `json:"pan_photo"`
	RegistrationPhoto  string              `json:"registration_photo"`
	Address            *BusinessAddressDTO `json:"address,omitempty"`
	PANNumber          string              `json:"pan_number"`
	RegistrationNumber string              `json:"registration_number"`
	DetailsCompleted   bool                `json:"details_completed"`
	KYCStatus          string              `json:"kyc_status"`
	AverageRating      float64             `json:"average_rating"`
	TotalReviews       int                 `json:"total_reviews"`
}

type BusinessDetailCreateDTO struct {
	BusinessName       string             `json:"business_name" required:"true"`
	BusinessPhoto      string             `json:"business_photo,omitempty"`
	Address            BusinessAddressDTO `json:"address" required:"true"`
	PANNumber          string             `json:"pan_number" required:"true"`
	RegistrationNumber string             `json:"registration_number" required:"true"`
	PANPhoto           string             `json:"pan_photo" required:"false"`
	RegistrationPhoto  string             `json:"registration_photo" required:"false"`
}

func (d *BusinessAddressDTO) ToModel() *models.BusinessAddress {
	return &models.BusinessAddress{
		Province:    d.Province,
		District:    d.District,
		LocalBody:   d.LocalBody,
		WardNo:      d.WardNo,
		Tole:        d.Tole,
		ZipCode:     d.ZipCode,
		Latitude:    d.Latitude,
		Longitude:   d.Longitude,
		LocationURL: d.LocationURL,
	}
}

func (d *BusinessDetailCreateDTO) ToModel() *models.BusinessDetail {
	return &models.BusinessDetail{
		BusinessName:       d.BusinessName,
		BusinessPhoto:      d.BusinessPhoto,
		PANNumber:          d.PANNumber,
		RegistrationNumber: d.RegistrationNumber,
		Address:            d.Address.ToModel(),
		DetailsCompleted:   true,
		KYCStatus:          framework.KYCStatusPending,
		PANPhoto:           d.PANPhoto,
		RegistrationPhoto:  d.RegistrationPhoto,
	}
}

func (d *BusinessDetailDTO) FromModel(model *models.BusinessDetail) *BusinessDetailDTO {
	res := &BusinessDetailDTO{
		ID:                 model.ID,
		OwnerID:            model.OwnerID,
		BusinessName:       model.BusinessName,
		BusinessPhoto:      model.BusinessPhoto,
		PANPhoto:           model.PANPhoto,
		RegistrationPhoto:  model.RegistrationPhoto,
		PANNumber:          model.PANNumber,
		RegistrationNumber: model.RegistrationNumber,
		DetailsCompleted:   model.DetailsCompleted,
		KYCStatus:          model.KYCStatus,
		AverageRating:      model.AverageRating,
		TotalReviews:       model.TotalReviews,
	}
	if model.Address != nil {
		res.Address = &BusinessAddressDTO{
			ID:          model.Address.ID,
			Province:    model.Address.Province,
			District:    model.Address.District,
			LocalBody:   model.Address.LocalBody,
			WardNo:      model.Address.WardNo,
			Tole:        model.Address.Tole,
			ZipCode:     model.Address.ZipCode,
			Latitude:    model.Address.Latitude,
			Longitude:   model.Address.Longitude,
			LocationURL: model.Address.LocationURL,
		}
	}
	return res
}

type FilterBusinessDetailDTO struct {
	common.SortOrder
	common.Pagination
	ID               string        `query:"id"`
	OwnerID          string        `query:"owner_id"`
	BusinessName     string        `query:"business_name"`
	Province         string        `query:"province"`
	District         string        `query:"district"`
	LocalBody        string        `query:"local_body"`
	KYCStatus        string        `query:"kyc_status"`
	DetailsCompleted enum.BoolEnum `query:"details_completed" enum:"TRUE,FALSE"`
	Latitude         float64       `query:"latitude"`
	Longitude        float64       `query:"longitude"`
	RadiusKm         float64       `query:"radius_km"`
}

func (d *FilterBusinessDetailDTO) ToModel() models.FilterBusinessDetail {
	var isDetailsCompleted *bool
	if d.DetailsCompleted != "" {
		val := d.DetailsCompleted.ToBool()
		isDetailsCompleted = &val
	}
	return models.FilterBusinessDetail{
		SortOrder:        d.SortOrder,
		ID:               d.ID,
		OwnerID:          d.OwnerID,
		BusinessName:     d.BusinessName,
		Province:         d.Province,
		District:         d.District,
		LocalBody:        d.LocalBody,
		KYCStatus:        d.KYCStatus,
		DetailsCompleted: isDetailsCompleted,
		Latitude:         d.Latitude,
		Longitude:        d.Longitude,
		RadiusKm:         d.RadiusKm,
	}
}

type UpdateBusinessDetailStatusDTO struct {
	Status string `json:"status" enum:"APPROVED,REJECTED"`
}
