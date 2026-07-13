package ai_summary

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo   *repository.AISummaryRepository
	logger framework.Logger
}

func NewService(repo *repository.AISummaryRepository, logger framework.Logger) *Service {
	return &Service{repo: repo, logger: logger}
}

// SaveResult upserts an AI verification result for the given business.
func (s *Service) SaveResult(
	ctx context.Context,
	businessID, answer, summary string,
) (*models.AISummary, error) {
	record := &models.AISummary{
		BusinessID: businessID,
		Answer:     answer,
		Summary:    summary,
	}
	result, err := s.repo.UpsertAISummary(ctx, record)
	if err != nil {
		s.logger.Errorf("[ai_summary] SaveResult error for business %s: %v", businessID, err)
		return nil, err
	}
	return result, nil
}

// GetResult fetches the stored AI result for the given business.
func (s *Service) GetResult(ctx context.Context, businessID string) (*models.AISummary, error) {
	result, err := s.repo.FindAISummaryByBusinessID(ctx, businessID)
	if err != nil {
		s.logger.Errorf("[ai_summary] GetResult error for business %s: %v", businessID, err)
		return nil, err
	}
	return result, nil
}
