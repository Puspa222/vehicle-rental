package repository

import (
	"context"
	"fmt"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type VehicleRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewVehicleRepository(
	logger framework.Logger,
	db *gorm.DB,
) *VehicleRepository {
	return &VehicleRepository{
		logger,
		db,
	}
}

func (r *VehicleRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *VehicleRepository) WithTx(tx *gorm.DB) *VehicleRepository {
	return &VehicleRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *VehicleRepository) Transaction(ctx context.Context, fn func(repo *VehicleRepository) error) error {
	tx := r.db.WithContext(ctx).Begin()
	if tx.Error != nil {
		return tx.Error
	}
	repo := r.WithTx(tx)
	err := fn(repo)
	if err != nil {
		tx.Rollback()
		return err
	}
	return tx.Commit().Error
}

func (r *VehicleRepository) CreateVehicle(
	ctx context.Context,
	vehicle *models.Vehicle,
) (*models.Vehicle, error) {
	if err := r.db.
		WithContext(ctx).
		Create(vehicle).
		Error; err != nil {
		r.logger.Error("[vehicle] error: CreateVehicle::", err)
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}
	return vehicle, nil
}

func (r *VehicleRepository) GetVehicleByID(
	ctx context.Context,
	id string,
) (*models.Vehicle, error) {
	var vehicle models.Vehicle
	if err := r.db.
		WithContext(ctx).
		Preload("Business").
		Preload("Business.Owner").
		Where("id = ?", id).
		First(&vehicle).
		Error; err != nil {
		r.logger.Error("[vehicle] error: GetVehicleByID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}
	return &vehicle, nil
}

func (r *VehicleRepository) FilterVehicle(
	ctx context.Context,
	pagination *common.Pagination,
	f models.FilterVehicle,
) (*common.PaginatedResult[models.Vehicle], error) {

	var vehicles []models.Vehicle
	var total int64

	dbQuery := r.db.
		WithContext(ctx).
		Model(&models.Vehicle{}).
		Preload("Business")

	query, err := f.GetQuery(dbQuery)
	if err != nil {
		r.logger.Error("[vehicle] error: FilterVehicle::", err.Error())
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}

	sortOrder := fmt.Sprintf("%s %s", f.GetOrderBy(), f.GetAscDesc())

	if err := query.
		Order(sortOrder).
		Limit(pagination.Limit).
		Offset(pagination.Page * pagination.Limit).
		Find(&vehicles).
		Offset(-1).
		Limit(-1).
		Count(&total).
		Error; err != nil {

		r.logger.Error("[vehicle] error: FilterVehicle::", err.Error())
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}

	return &common.PaginatedResult[models.Vehicle]{
		Total:   total,
		Items:   vehicles,
		HasNext: (int(total) - pagination.Limit*(pagination.Page+1)) > 0,
	}, nil
}

func (r *VehicleRepository) UpdateVehicle(
	ctx context.Context,
	vehicle *models.Vehicle,
) (*models.Vehicle, error) {

	r.logger.Infoln("available number = ", vehicle.AvailableNumber)
	if err := r.db.WithContext(ctx).
		Model(&models.Vehicle{}).
		Where("id = ?", vehicle.ID).
		Select("*").
		Updates(vehicle).Error; err != nil {
		r.logger.Error("[vehicle] error: UpdateVehicle::", err)
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}

	if err := r.db.WithContext(ctx).
		Preload("Business").
		Where("id = ?", vehicle.ID).
		First(vehicle).Error; err != nil {
		r.logger.Error("[vehicle] error: UpdateVehicle::", err.Error())
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}

	return vehicle, nil
}

// GetVehicleByIDForUpdate fetches a vehicle row with a FOR UPDATE lock to prevent concurrent modifications.
func (r *VehicleRepository) GetVehicleByIDForUpdate(
	ctx context.Context,
	id string,
) (*models.Vehicle, error) {
	var vehicle models.Vehicle
	if err := r.db.
		WithContext(ctx).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		Preload("Business").
		Preload("Business.Owner").
		Where("id = ?", id).
		First(&vehicle).Error; err != nil {
		r.logger.Error("[vehicle] error: GetVehicleByIDForUpdate::", err)
		return nil, common.HandleDBError(err, domainerror.ErrVehicle)
	}
	return &vehicle, nil
}
