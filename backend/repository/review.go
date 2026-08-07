package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type ReviewRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewReviewRepository(
	logger framework.Logger,
	db *gorm.DB,
) *ReviewRepository {
	return &ReviewRepository{
		logger,
		db,
	}
}

func (r *ReviewRepository) GetDB() *gorm.DB {
	return r.db
}

func (r *ReviewRepository) WithTx(tx *gorm.DB) *ReviewRepository {
	return &ReviewRepository{
		db:     tx,
		logger: r.logger,
	}
}

func (r *ReviewRepository) Transaction(ctx context.Context, fn func(repo *ReviewRepository) error) error {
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

func (r *ReviewRepository) Create(ctx context.Context, review *models.Review) (*models.Review, error) {
	if err := r.db.WithContext(ctx).Create(review).Error; err != nil {
		r.logger.Error("[review] error: Create::", err)
		return nil, common.HandleDBError(err, domainerror.ErrReview)
	}
	return review, nil
}

func (r *ReviewRepository) Update(ctx context.Context, review *models.Review) error {
	if err := r.db.WithContext(ctx).Save(review).Error; err != nil {
		r.logger.Error("[review] error: Update::", err)
		return common.HandleDBError(err, domainerror.ErrReview)
	}
	return nil
}

func (r *ReviewRepository) Delete(ctx context.Context, reviewID string) error {
	if err := r.db.WithContext(ctx).Delete(&models.Review{}, "id = ?", reviewID).Error; err != nil {
		r.logger.Error("[review] error: Delete::", err)
		return common.HandleDBError(err, domainerror.ErrReview)
	}
	return nil
}

func (r *ReviewRepository) GetByID(ctx context.Context, reviewID string) (*models.Review, error) {
	var review models.Review
	err := r.db.WithContext(ctx).
		Where("id = ?", reviewID).
		First(&review).
		Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, domainerror.ErrReviewNotFound
		}
		r.logger.Error("[review] error: GetByID::", err)
		return nil, common.HandleDBError(err, domainerror.ErrReview)
	}
	return &review, nil
}

func (r *ReviewRepository) GetBusinessReviews(
	ctx context.Context,
	businessID string,
	currentUserID string,
	pagination *common.Pagination,
) (*common.PaginatedResult[models.Review], error) {
	var reviews []models.Review
	var total int64

	query := r.db.WithContext(ctx).
		Model(&models.Review{}).
		Preload("User").
		Where("business_id = ?", businessID)

	if err := query.Count(&total).Error; err != nil {
		r.logger.Error("[review] error: GetBusinessReviews::Count::", err)
		return nil, common.HandleDBError(err, domainerror.ErrReview)
	}

	if currentUserID != "" {
		query = query.Order(gorm.Expr("CASE WHEN user_id = ? THEN 0 ELSE 1 END ASC, created_at DESC", currentUserID))
	} else {
		query = query.Order("created_at DESC")
	}

	err := query.
		Limit(pagination.Limit).
		Offset(pagination.GetOffset()).
		Find(&reviews).
		Error

	if err != nil {
		r.logger.Error("[review] error: GetBusinessReviews::Find::", err)
		return nil, common.HandleDBError(err, domainerror.ErrReview)
	}

	return &common.PaginatedResult[models.Review]{
		Total:   total,
		Items:   reviews,
		HasNext: (int(total) - pagination.Limit*(pagination.Page+1)) > 0,
	}, nil
}

func (r *ReviewRepository) ExistsByUserAndBusiness(ctx context.Context, userID, businessID string) (bool, error) {
	var count int64
	err := r.db.WithContext(ctx).
		Model(&models.Review{}).
		Where("user_id = ? AND business_id = ?", userID, businessID).
		Count(&count).
		Error
	if err != nil {
		r.logger.Error("[review] error: ExistsByUserAndBusiness::", err)
		return false, common.HandleDBError(err, domainerror.ErrReview)
	}
	return count > 0, nil
}

func (r *ReviewRepository) CountAndAverageByBusiness(ctx context.Context, businessID string) (int64, float64, error) {
	var result struct {
		TotalReviews  int64
		AverageRating float64
	}
	err := r.db.WithContext(ctx).
		Table("reviews").
		Select("COUNT(*) AS total_reviews, COALESCE(AVG(rating), 0.0) AS average_rating").
		Where("business_id = ? AND deleted_at IS NULL", businessID).
		Scan(&result).
		Error
	if err != nil {
		r.logger.Error("[review] error: CountAndAverageByBusiness::", err)
		return 0, 0.0, common.HandleDBError(err, domainerror.ErrReview)
	}
	return result.TotalReviews, result.AverageRating, nil
}
