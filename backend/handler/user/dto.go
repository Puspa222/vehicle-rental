package user

import (
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/models"
)

type SignupInitRequest struct {
	Email string `json:"email" required:"true"`
}

func (c *SignupInitRequest) ToModel() *models.SignUpPending {
	return &models.SignUpPending{
		Email: c.Email,
	}
}

type SignupInitResponse struct {
	Message string `json:"message"`
}

type CreateUserRequest struct {
	Password string `json:"password" required:"true"`
	Email    string `json:"email" required:"true"`
	FullName string `json:"full_name" required:"true"`
	OTP      string `json:"otp" required:"true"`
	Role     string `json:"role" required:"true" enum:"BUSINESS_OWNER,CUSTOMER"`
}

func (c *CreateUserRequest) ToModel() (*models.User, error) {
	return &models.User{
		Password: c.Password,
		Email:    c.Email,
		FullName: c.FullName,
		Role:     c.Role,
	}, nil
}

type UserCreateResponse struct {
	Message string `json:"message"`
	ID      string `json:"id"`
}

type UserResponse struct {
	ID         string    `json:"id"`
	Email      string    `json:"email"`
	FullName   string    `json:"full_name"`
	IsVerified bool      `json:"is_verified"`
	Role       string    `json:"role"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

func (c *UserResponse) FromModel(user *models.User) *UserResponse {
	return &UserResponse{
		ID:         user.ID,
		Email:      user.Email,
		FullName:   user.FullName,
		IsVerified: user.IsVerified,
		Role:       user.Role,
		CreatedAt:  user.CreatedAt,
		UpdatedAt:  user.UpdatedAt,
	}
}

type LoginUserRequest struct {
	Email    string `json:"email" required:"true"`
	Password string `json:"password" required:"true"`
}

type LoginUserResponse struct {
	UserResponse
	AccessToken string `json:"access_token"`
}

func (c *LoginUserResponse) FromModel(user *models.User, token string) *LoginUserResponse {
	userResp := UserResponse{}
	return &LoginUserResponse{
		AccessToken:  token,
		UserResponse: *userResp.FromModel(user),
	}
}

type RefreshTokenRequest struct {
	RefreshToken string `cookie:"refresh_token"`
}

type RefreshAccessTokenResponse struct {
	AccessToken string `json:"access_token"`
}

type BusinessDetailResponse struct {
	ID                 string `json:"id"`
	BusinessName       string `json:"business_name"`
	BusinessPhoto      string `json:"business_photo"`
	PANNumber          string `json:"pan_number"`
	RegistrationNumber string `json:"registration_number"`
	PANPhoto           string `json:"pan_photo"`
	RegistrationPhoto  string `json:"registration_photo"`
	DetailsCompleted   bool   `json:"details_completed"`
	KYCStatus          string `json:"kyc_status"`
}

func (r *BusinessDetailResponse) FromModel(
	business *models.BusinessDetail,
) *BusinessDetailResponse {
	if business == nil {
		return nil
	}

	return &BusinessDetailResponse{
		ID:                 business.ID,
		BusinessName:       business.BusinessName,
		BusinessPhoto:      business.BusinessPhoto,
		PANNumber:          business.PANNumber,
		RegistrationNumber: business.RegistrationNumber,
		PANPhoto:           business.PANPhoto,
		RegistrationPhoto:  business.RegistrationPhoto,
		DetailsCompleted:   business.DetailsCompleted,
		KYCStatus:          business.KYCStatus,
	}
}

type WhoAmIResponse struct {
	ID         string    `json:"id"`
	Email      string    `json:"email"`
	FullName   string    `json:"full_name"`
	IsVerified bool      `json:"is_verified"`
	Role       string    `json:"role"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`

	BusinessDetails *BusinessDetailResponse `json:"business_details,omitempty"`
}

func (r *WhoAmIResponse) FromModel(
	user *models.User,
	business *models.BusinessDetail,
) *WhoAmIResponse {
	resp := &WhoAmIResponse{
		ID:         user.ID,
		Email:      user.Email,
		FullName:   user.FullName,
		IsVerified: user.IsVerified,
		Role:       user.Role,
		CreatedAt:  user.CreatedAt,
		UpdatedAt:  user.UpdatedAt,
	}

	if business != nil {
		resp.BusinessDetails = (&BusinessDetailResponse{}).FromModel(business)
	}

	return resp
}

type ForgotPasswordInitRequest struct {
	Email string `json:"email" required:"true"`
}

type ForgotPasswordRequest struct {
	Email       string `json:"email" required:"true"`
	OTP         string `json:"otp" required:"true"`
	NewPassword string `json:"new_password" required:"true"`
}
