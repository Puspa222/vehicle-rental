package review

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/service/review"
)

type Controller struct {
	logger  framework.Logger
	service *review.Service
}

func NewController(
	logger framework.Logger,
	service *review.Service,
) *Controller {
	return &Controller{
		logger:  logger,
		service: service,
	}
}

func (c *Controller) HandleCreateReview(
	ctx context.Context,
	input *common.RequestWithIDPath[CreateReviewRequest],
) (*common.Response[common.MessageOnly], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	reviewModel := input.Body.ToModel(userID, input.ID)
	_, err := c.service.CreateReview(ctx, reviewModel)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Review created successfully.",
		},
	}, nil
}

func (c *Controller) HandleGetBusinessReviews(
	ctx context.Context,
	input *GetBusinessReviewsRequest,
) (*common.Response[BusinessReviewsResponseDTO], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	result, averageRating, err := c.service.GetBusinessReviews(
		ctx,
		input.BusinessID,
		userID,
		input.GetPage(),
		input.GetLimit(),
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	var myReview *MyReviewDTO
	reviewItems := make([]BusinessReviewItemDTO, 0, len(result.Items))

	for i := range result.Items {
		r := &result.Items[i]

		if r.UserID == userID {
			myReview = MyReviewFromModel(r)
			continue
		}

		reviewItems = append(reviewItems, BusinessReviewItemFromModel(r))
	}

	return &common.Response[BusinessReviewsResponseDTO]{
		Body: BusinessReviewsResponseDTO{
			AverageRating: averageRating,
			TotalReviews:  result.Total,
			MyReview:      myReview,
			Reviews:       reviewItems,
		},
	}, nil
}

func (c *Controller) HandleUpdateReview(
	ctx context.Context,
	input *UpdateReviewRequest,
) (*common.Response[common.MessageOnly], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	_, err := c.service.UpdateReview(
		ctx,
		input.ReviewID,
		userID,
		input.Body.Rating,
		input.Body.Review,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Review updated successfully.",
		},
	}, nil
}

func (c *Controller) HandleDeleteReview(
	ctx context.Context,
	input *DeleteReviewRequest,
) (*common.Response[common.MessageOnly], error) {
	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	userRole := common.GetUserRoleFromContext(ctx)

	err := c.service.DeleteReview(ctx, input.ReviewID, userID, userRole)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Review deleted successfully.",
		},
	}, nil
}
