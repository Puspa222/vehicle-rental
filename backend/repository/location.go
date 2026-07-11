package repository

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
)

type LocationRepository struct {
	csvReader *common.CSVReader
	logger    framework.Logger
}

func NewLocationRepository(csvReader *common.CSVReader, logger framework.Logger) *LocationRepository {
	return &LocationRepository{
		csvReader,
		logger,
	}
}

func (r *LocationRepository) FindAllProvinces() ([]models.Province, error) {
	csvFilePath := "resources/province.csv"

	records, err := r.csvReader.ReadCSV(csvFilePath)
	if err != nil {
		r.logger.Error("[GetAllProvinces] error: FindAllProvinces::", err.Error())
		return nil, domainerror.ErrGetDataFailed
	}

	provinces := []models.Province{}

	// Skip the header row and parse the data
	for i, record := range records {
		if i == 0 {
			continue
		}
		province := models.Province{
			ProvinceID:  record[0],
			NepaliName:  record[1],
			EnglishName: record[2],
		}
		provinces = append(provinces, province)
	}
	return provinces, nil
}

func (r *LocationRepository) FindAllDistricts() ([]models.District, error) {
	csvFilePath := "resources/district.csv"

	records, err := r.csvReader.ReadCSV(csvFilePath)
	if err != nil {
		r.logger.Error("[GetAllDistricts] error: FindAllDistricts::", err.Error())
		return nil, domainerror.ErrGetDataFailed
	}

	districts := []models.District{}

	// Skip the header row and parse the data
	for i, record := range records {
		if i == 0 {
			continue
		}
		district := models.District{
			EnglishName: record[0],
			NepaliName:  record[1],
			ProvinceID:  record[2],
			DistrictID:  record[3],
		}
		districts = append(districts, district)
	}
	return districts, nil
}

func (r *LocationRepository) FindDistrictsByProvinceID(provinceID string) ([]models.District, error) {
	districtList, err := r.FindAllDistricts()
	if err != nil {
		r.logger.Error("[District] error: GetDistrictsByProvinceID ::", err.Error())
		return []models.District{}, err
	}

	var matchingDistricts []models.District

	for _, district := range districtList {
		if district.ProvinceID == provinceID {
			matchingDistricts = append(matchingDistricts, district)
		}
	}

	return matchingDistricts, nil
}

func (r *LocationRepository) FindAllLocalBodies() ([]models.LocalBody, error) {
	csvFilePath := "resources/local_bodies.csv"

	records, err := r.csvReader.ReadCSV(csvFilePath)
	if err != nil {
		r.logger.Error("[GetAllLocalBodies] error: FindAllLocalBodies::", err.Error())
		return nil, domainerror.ErrGetDataFailed
	}

	localBodies := []models.LocalBody{}

	// Skip the header row and parse the data
	for i, record := range records {
		if i == 0 {
			continue
		}
		localBody := models.LocalBody{
			LocalBodyID: record[0],
			NepaliName:  record[1],
			EnglishName: record[2],
			DistrictID:  record[3],
		}
		localBodies = append(localBodies, localBody)
	}
	return localBodies, nil
}

func (r *LocationRepository) FindLocalBodiesByDistrictID(districtID string) ([]models.LocalBody, error) {
	localBodyList, err := r.FindAllLocalBodies()
	if err != nil {
		r.logger.Error("[LocalBody] error: FindLocalBodiesByDistrictID ::", err.Error())
		return []models.LocalBody{}, err
	}

	var matchingLocalBodies []models.LocalBody

	for _, localBody := range localBodyList {
		if localBody.DistrictID == districtID {
			matchingLocalBodies = append(matchingLocalBodies, localBody)
		}
	}

	return matchingLocalBodies, nil
}
