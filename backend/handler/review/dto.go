package review

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
)

type CreateReviewRequest struct {
	Rating int16   `json:"rating" required:"true" minimum:"1" maximum:"5"`
	Review *string `json:"review" required:"false"`
}

func (c *CreateReviewRequest) ToModel(userID string, businessID string) *models.Review {
	return &models.Review{
		UserID:     userID,
		BusinessID: businessID,
		Rating:     c.Rating,
		Review:     c.Review,
	}
}

type GetBusinessReviewsRequest struct {
	BusinessID string `path:"business_id" required:"true"`
	common.Pagination
}

type UpdateReviewInput struct {
	Rating int16   `json:"rating" required:"true" minimum:"1" maximum:"5"`
	Review *string `json:"review" required:"false"`
}

type UpdateReviewRequest struct {
	ReviewID string            `path:"review_id" required:"true"`
	Body     UpdateReviewInput `json:"body" required:"true"`
}

type DeleteReviewRequest struct {
	ReviewID string `path:"review_id" required:"true"`
}

type MyReviewDTO struct {
	ID        string    `json:"id"`
	Rating    int16     `json:"rating"`
	Review    *string   `json:"review"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type BusinessReviewItemDTO struct {
	ID        string    `json:"id"`
	UserName  string    `json:"user_name"`
	Rating    int16     `json:"rating"`
	Review    *string   `json:"review"`
	CreatedAt time.Time `json:"created_at"`
}

type BusinessReviewsResponseDTO struct {
	AverageRating float64                 `json:"average_rating"`
	TotalReviews  int64                   `json:"total_reviews"`
	MyReview      *MyReviewDTO            `json:"my_review"`
	Reviews       []BusinessReviewItemDTO `json:"reviews"`
}

func MyReviewFromModel(m *models.Review) *MyReviewDTO {
	if m == nil {
		return nil
	}
	return &MyReviewDTO{
		ID:        m.ID,
		Rating:    m.Rating,
		Review:    m.Review,
		CreatedAt: m.CreatedAt,
		UpdatedAt: m.UpdatedAt,
	}
}

func BusinessReviewItemFromModel(m *models.Review) BusinessReviewItemDTO {
	return BusinessReviewItemDTO{
		ID:        m.ID,
		UserName:  m.User.FullName,
		Rating:    m.Rating,
		Review:    m.Review,
		CreatedAt: m.CreatedAt,
	}
}
