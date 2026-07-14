package ai_summary

import (
	"context"
	"encoding/json"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	ai_summary_svc "github.com/Puspa222/vehicle-rental/backend/service/ai_summary"
)

// Controller handles HTTP requests related to AI verification summaries.
type Controller struct {
	logger  framework.Logger
	service *ai_summary_svc.Service
}

func NewController(logger framework.Logger, service *ai_summary_svc.Service) *Controller {
	return &Controller{logger: logger, service: service}
}

// HandleSaveAISummary stores an AI verification result sent by the Python AI service.
// POST /ai/summary
func (c *Controller) HandleSaveAISummary(
	ctx context.Context,
	input *common.Request[SaveAISummaryDTO],
) (*common.Response[AISummaryResponseDTO], error) {

	dto := input.Body
	if dto.BusinessID == "" || dto.Answer == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidInput)
	}

	// Normalise summary: ensure it is valid JSON; fall back to "[]".
	summaryJSON := dto.Summary
	if summaryJSON == "" || !json.Valid([]byte(summaryJSON)) {
		summaryJSON = "[]"
	}

	record, err := c.service.SaveResult(ctx, dto.BusinessID, dto.Answer, summaryJSON)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[AISummaryResponseDTO]{
		Body: AISummaryResponseDTO{
			ID:         record.ID,
			BusinessID: record.BusinessID,
			Answer:     record.Answer,
			Summary:    record.Summary,
			CreatedAt:  record.CreatedAt,
			UpdatedAt:  record.UpdatedAt,
		},
	}, nil
}

// HandleGetAISummary returns the stored AI summary for a given business ID.
// GET /ai/summary/{id}
func (c *Controller) HandleGetAISummary(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[AISummaryResponseDTO], error) {

	record, err := c.service.GetResult(ctx, input.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[AISummaryResponseDTO]{
		Body: AISummaryResponseDTO{
			ID:         record.ID,
			BusinessID: record.BusinessID,
			Answer:     record.Answer,
			Summary:    record.Summary,
			CreatedAt:  record.CreatedAt,
			UpdatedAt:  record.UpdatedAt,
		},
	}, nil
}
