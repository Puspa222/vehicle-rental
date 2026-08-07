package review

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo         *repository.ReviewRepository
	bookingRepo  *repository.BookingRepository
	businessRepo *repository.BusinessDetailRepository
	logger       framework.Logger
}

func NewService(
	repo *repository.ReviewRepository,
	bookingRepo *repository.BookingRepository,
	businessRepo *repository.BusinessDetailRepository,
	logger framework.Logger,
) *Service {
	return &Service{
		repo:         repo,
		bookingRepo:  bookingRepo,
		businessRepo: businessRepo,
		logger:       logger,
	}
}

func (s *Service) recalculateAndUpdateBusinessRating(ctx context.Context, reviewRepo *repository.ReviewRepository, businessID string) error {
	totalReviews, averageRating, err := reviewRepo.CountAndAverageByBusiness(ctx, businessID)
	if err != nil {
		return err
	}

	businessRepo := s.businessRepo.WithTx(reviewRepo.GetDB())
	return businessRepo.UpdateRating(ctx, businessID, averageRating, totalReviews)
}

func (s *Service) CreateReview(ctx context.Context, review *models.Review) (*models.Review, error) {
	business, err := s.businessRepo.FindBusinessDetailByID(ctx, review.BusinessID)
	if err != nil {
		return nil, err
	}
	if business == nil {
		return nil, domainerror.ErrBusinessDetailDoesNotExist
	}

	booking, err := s.bookingRepo.GetCompletedBookingByUserAndBusiness(ctx, review.UserID, review.BusinessID)
	if err != nil {
		return nil, err
	}
	if booking == nil {
		return nil, domainerror.ErrBookingNotCompleted
	}

	exists, err := s.repo.ExistsByUserAndBusiness(ctx, review.UserID, review.BusinessID)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, domainerror.ErrReviewAlreadyExists
	}

	var createdReview *models.Review
	err = s.repo.Transaction(ctx, func(txRepo *repository.ReviewRepository) error {
		var txErr error
		createdReview, txErr = txRepo.Create(ctx, review)
		if txErr != nil {
			return txErr
		}

		return s.recalculateAndUpdateBusinessRating(ctx, txRepo, review.BusinessID)
	})

	if err != nil {
		return nil, err
	}

	return createdReview, nil
}

func (s *Service) GetBusinessReviews(
	ctx context.Context,
	businessID string,
	currentUserID string,
	page, limit int,
) (*common.PaginatedResult[models.Review], float64, error) {
	business, err := s.businessRepo.FindBusinessDetailByID(ctx, businessID)
	if err != nil {
		return nil, 0, err
	}
	if business == nil {
		return nil, 0, domainerror.ErrBusinessDetailDoesNotExist
	}
	pagination := &common.Pagination{
		Page:  page,
		Limit: limit,
	}

	reviews, err := s.repo.GetBusinessReviews(ctx, businessID, currentUserID, pagination)
	if err != nil {
		return nil, 0, err
	}

	return reviews, business.AverageRating, nil
}

func (s *Service) UpdateReview(
	ctx context.Context,
	reviewID string,
	userID string,
	rating int16,
	reviewText *string,
) (*models.Review, error) {
	existingReview, err := s.repo.GetByID(ctx, reviewID)
	if err != nil {
		return nil, err
	}

	if existingReview.UserID != userID {
		return nil, domainerror.ErrReviewOwnerMismatch
	}

	existingReview.Rating = rating
	existingReview.Review = reviewText

	err = s.repo.Transaction(ctx, func(txRepo *repository.ReviewRepository) error {
		if txErr := txRepo.Update(ctx, existingReview); txErr != nil {
			return txErr
		}
		return s.recalculateAndUpdateBusinessRating(ctx, txRepo, existingReview.BusinessID)
	})

	if err != nil {
		return nil, err
	}

	return existingReview, nil
}

func (s *Service) DeleteReview(ctx context.Context, reviewID string, userID string, userRole string) error {
	existingReview, err := s.repo.GetByID(ctx, reviewID)
	if err != nil {
		return err
	}

	if existingReview.UserID != userID && userRole != framework.RoleAdmin {
		return domainerror.ErrReviewOwnerMismatch
	}

	return s.repo.Transaction(ctx, func(txRepo *repository.ReviewRepository) error {
		if txErr := txRepo.Delete(ctx, reviewID); txErr != nil {
			return txErr
		}
		return s.recalculateAndUpdateBusinessRating(ctx, txRepo, existingReview.BusinessID)
	})
}
