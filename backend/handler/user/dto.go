package user

import "github.com/Puspa222/vehicle-rental/backend/packages/models"

type SignupInitRequest struct {
	Username string `json:"username" minlength:"5" maxlength:"15" required:"true"`
	Email    string `json:"email" required:"true"`
}

func (c *SignupInitRequest) ToModel() (*models.SignUpPending, error) {
	return &models.SignUpPending{
		Email: c.Email,
	}, nil
}

type SignupInitResponse struct {
	Message string `json:"message"`
}

type CreateUserRequest struct {
	Password string `json:"password" required:"true"`
	Email    string `json:"email" required:"true"`
	FullName string `json:"full_name" required:"true"`
	OTP      string `json:"otp" required:"true"`
}

func (c *CreateUserRequest) ToModel() (*models.User, error) {
	return &models.User{
		Password: c.Password,
		Email:    c.Email,
		FullName: c.FullName,
	}, nil
}

type UserCreateResponse struct {
	Message string `json:"message"`
	ID      string `json:"id"`
}
