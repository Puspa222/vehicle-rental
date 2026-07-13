package repository

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"gorm.io/gorm"
)

type AISummaryRepository struct {
	logger framework.Logger
	db     *gorm.DB
}

func NewAISummaryRepository(logger framework.Logger, db *gorm.DB) *AISummaryRepository {
	return &AISummaryRepository{logger: logger, db: db}
}

// UpsertAISummary inserts a new record or replaces the existing one for the same business_id.
func (r *AISummaryRepository) UpsertAISummary(
	ctx context.Context,
	record *models.AISummary,
) (*models.AISummary, error) {
	// Try to find an existing record for this business.
	var existing models.AISummary
	err := r.db.WithContext(ctx).
		Where("business_id = ?", record.BusinessID).
		First(&existing).Error

	if err != nil && err != gorm.ErrRecordNotFound {
		r.logger.Error("[ai_summary] UpsertAISummary find error: ", err)
		return nil, common.HandleDBError(err, nil)
	}

	if err == gorm.ErrRecordNotFound {
		// Create new record.
		if createErr := r.db.WithContext(ctx).Create(record).Error; createErr != nil {
			r.logger.Error("[ai_summary] UpsertAISummary create error: ", createErr)
			return nil, common.HandleDBError(createErr, nil)
		}
		return record, nil
	}

	// Update existing record.
	existing.Answer = record.Answer
	existing.Summary = record.Summary
	if saveErr := r.db.WithContext(ctx).Save(&existing).Error; saveErr != nil {
		r.logger.Error("[ai_summary] UpsertAISummary update error: ", saveErr)
		return nil, common.HandleDBError(saveErr, nil)
	}
	return &existing, nil
}

// FindAISummaryByBusinessID retrieves the AI summary for a given business_id.
func (r *AISummaryRepository) FindAISummaryByBusinessID(
	ctx context.Context,
	businessID string,
) (*models.AISummary, error) {
	var record models.AISummary
	if err := r.db.WithContext(ctx).
		Where("business_id = ?", businessID).
		First(&record).Error; err != nil {
		r.logger.Error("[ai_summary] FindAISummaryByBusinessID error: ", err)
		return nil, common.HandleDBError(err, nil)
	}
	return &record, nil
}
