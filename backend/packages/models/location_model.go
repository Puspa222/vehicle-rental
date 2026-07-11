package models

type Province struct {
	ProvinceID  string `json:"province_id"`
	NepaliName  string `json:"nepali_name"`
	EnglishName string `json:"english_name"`
}

type District struct {
	DistrictID  string `json:"district_id"`
	EnglishName string `json:"english_name"`
	NepaliName  string `json:"nepali_name"`
	ProvinceID  string `json:"province_id"`
}

type LocalBody struct {
	LocalBodyID string `json:"localbody_id"`
	NepaliName  string `json:"nepali_name"`
	EnglishName string `json:"english_name"`
	DistrictID  string `json:"district_id"`
}
