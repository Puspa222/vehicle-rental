package repository

import (
	"context"
	"fmt"
	"strings"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type BusinessDetailRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewBusinessDetailRepository(
	logger framework.Logger,
	db *gorm.DB,
) *BusinessDetailRepository {
	return &BusinessDetailRepository{
		logger,
		db,
	}
}

func (r *BusinessDetailRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *BusinessDetailRepository) WithTx(tx *gorm.DB) *BusinessDetailRepository {
	return &BusinessDetailRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *BusinessDetailRepository) Transaction(ctx context.Context, fn func(repo *BusinessDetailRepository) error) error {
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

func (r *BusinessDetailRepository) CreateBusinessDetail(
	ctx context.Context,
	businessDetail *models.BusinessDetail,
) (*models.BusinessDetail, error) {
	if err := r.db.
		WithContext(ctx).
		Create(businessDetail).
		Error; err != nil {
		r.logger.Error("[business_detail] error: CreateBusinessDetail::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}

	return businessDetail, nil
}

func (r *BusinessDetailRepository) FindBusinessDetailByOwnerID(
	ctx context.Context,
	ownerID string,
) (*models.BusinessDetail, error) {
	var detail models.BusinessDetail
	if err := r.db.
		WithContext(ctx).
		Preload("Address").
		Preload("Owner.User").
		Where("owner_id = ?", ownerID).
		First(&detail).Error; err != nil {
		r.logger.Error("[business_detail] error: FindBusinessDetailByOwnerID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}
	return &detail, nil
}

func (r *BusinessDetailRepository) FindBusinessDetailByUserID(
	ctx context.Context,
	userID string,
) (*models.BusinessDetail, error) {
	var detail models.BusinessDetail
	if err := r.db.
		WithContext(ctx).
		Preload("Owner").
		Joins("JOIN business_owner_details bod ON business_details.owner_id = bod.id").
		Where("bod.user_id = ?", userID).
		First(&detail).Error; err != nil {
		r.logger.Error("[business_detail] error: FindBusinessDetailByUserID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}
	return &detail, nil
}

func (r *BusinessDetailRepository) FindBusinessDetailByID(
	ctx context.Context,
	id string,
) (*models.BusinessDetail, error) {
	var detail models.BusinessDetail
	if err := r.db.
		WithContext(ctx).
		Preload("Address").
		Preload("Owner.User").
		Where("id = ?", id).
		First(&detail).Error; err != nil {
		r.logger.Error("[business_detail] error: FindBusinessDetailByID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}
	return &detail, nil
}

func (r *BusinessDetailRepository) UpdateBusinessDetail(
	ctx context.Context,
	businessDetail *models.BusinessDetail,
) (*models.BusinessDetail, error) {
	err := r.Transaction(ctx, func(repo *BusinessDetailRepository) error {
		if err := repo.db.
			WithContext(ctx).
			Where("id = ?", businessDetail.ID).
			Updates(businessDetail).
			Error; err != nil {
			return err
		}

		if businessDetail.Address != nil {
			if businessDetail.Address.ID == "" {
				id, err := common.GenerateID()
				if err != nil {
					return err
				}
				businessDetail.Address.ID = id
				businessDetail.Address.BusinessDetailID = &businessDetail.ID
				if err := repo.db.WithContext(ctx).Create(businessDetail.Address).Error; err != nil {
					return err
				}
			} else {
				if err := repo.db.
					WithContext(ctx).
					Where("id = ?", businessDetail.Address.ID).
					Updates(businessDetail.Address).
					Error; err != nil {
					return err
				}
			}
		}
		return nil
	})

	if err != nil {
		r.logger.Error("[business_detail] error: UpdateBusinessDetail::", err)
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}

	return businessDetail, nil
}

func (r *BusinessDetailRepository) FilterBusinessDetail(
	ctx context.Context,
	pagination *common.Pagination,
	filter models.FilterBusinessDetail,
) (*common.PaginatedResult[models.BusinessDetail], error) {

	var (
		businessDetails []models.BusinessDetail
		total           int64
	)

	db := r.db.
		WithContext(ctx).
		Model(&models.BusinessDetail{}).
		Preload("Address").
		Preload("Owner").
		Preload("Vehicles")

	query, err := filter.GetQuery(db)
	if err != nil {
		r.logger.Error("[business_detail] error: FilterBusinessDetail::", err.Error())
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}

	orderBy := filter.OrderBy
	if orderBy == "" {
		orderBy = "created_at"
	}
	ascDesc := common.AscDesc(strings.ToUpper(filter.AscDesc.String()))
	if ascDesc.String() == "" {
		ascDesc = common.DESC
	}
	sortOrder := fmt.Sprintf("%s %s", orderBy, ascDesc)

	findQuery := query.Where(query).
		Limit(pagination.Limit).
		Offset(pagination.Page * pagination.Limit)
	if filter.HasNearby() {
		expr, args := filter.DistanceOrderExpr()
		findQuery = findQuery.Order(gorm.Expr(expr, args...))
	} else {
		findQuery = findQuery.Order(sortOrder)
	}

	if err := findQuery.
		Find(&businessDetails).
		Offset(-1).
		Limit(-1).
		Count(&total).
		Error; err != nil {
		r.logger.Error("[business_detail] error: FilterBusinessDetail::", err.Error())
		return nil, common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}

	return &common.PaginatedResult[models.BusinessDetail]{
		Total:   total,
		Items:   businessDetails,
		HasNext: (int(total) - pagination.Limit*(pagination.Page+1)) > 0,
	}, nil
}

func (r *BusinessDetailRepository) UpdateRating(
	ctx context.Context,
	businessID string,
	averageRating float64,
	totalReviews int64,
) error {
	if err := r.db.
		WithContext(ctx).
		Model(&models.BusinessDetail{}).
		Where("id = ?", businessID).
		Updates(map[string]interface{}{
			"average_rating": averageRating,
			"total_reviews":  totalReviews,
		}).
		Error; err != nil {
		r.logger.Error("[business_detail] error: UpdateRating::", err.Error())
		return common.HandleDBError(err, domainerror.ErrBusinessDetail)
	}
	return nil
}
