package user

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"net/http"
	"net/smtp"
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
	"golang.org/x/crypto/bcrypt"
)

type Controller struct {
	logger  framework.Logger
	service *user.Service
	env     *framework.Env
}

func NewController(
	logger framework.Logger,
	service *user.Service,
	env *framework.Env,
) *Controller {
	return &Controller{
		logger,
		service,
		env,
	}
}

func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 5)
	return string(bytes), err
}

func CheckPasswordHash(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

func (c *Controller) SendEmail(email, otp string) error {
	auth := smtp.PlainAuth(
		"",
		"acharya.rajan.raj11@gmail.com",
		c.env.GoogleMailPassword,
		"smtp.gmail.com",
	)
	message := []byte(fmt.Sprintf(
		"From: Sarathi <acharya.rajan.raj11@gmail.com>\r\n"+
			"To: %s\r\n"+
			"Subject: Sarathi Verification Code\r\n"+
			"MIME-Version: 1.0\r\n"+
			"Content-Type: text/plain; charset=\"UTF-8\"\r\n"+
			"\r\n"+
			"Hello,\r\n\r\n"+
			"You requested a verification code for Sarathi.\r\n\r\n"+
			"Your One-Time Password (OTP) is: %s\r\n\r\n"+
			"This code will expire in 2 minutes.\r\n\r\n"+
			"If you did not request this, please ignore this email.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team\r\n",
		email,
		otp,
	))

	err := smtp.SendMail(
		"smtp.gmail.com:587",
		auth,
		"acharya.rajan.raj11@gmail.com",
		[]string{email},
		message,
	)
	if err != nil {
		c.logger.Error("[user] error: SendEmail ::", err)
		return domainerror.ErrInternal
	}
	return nil
}

func (c *Controller) GenerateOtp() (string, error) {
	bytes := make([]byte, 3)
	if _, err := rand.Read(bytes); err != nil {
		c.logger.Error("[user] error: GenerateOtp:: ", err)
		return "", domainerror.ErrInternal
	}
	return hex.EncodeToString(bytes), nil
}

func (c *Controller) HandleSignupInit(
	ctx context.Context,
	input *common.Request[SignupInitRequest],
) (*common.Response[SignupInitResponse], error) {

	if err := c.service.CheckExistingUser(ctx, input.Body.Email); err != nil {
		c.logger.Infoln("error")
		return nil, common.HandleResponseError(c.logger, err)
	}
	signupPendingModel := input.Body.ToModel()
	otp, err := c.GenerateOtp()
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	hashedOTP, err := HashPassword(otp)
	if err != nil {
		c.logger.Error("[user] error: HashOTP ::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInternal)
	}
	signupPendingModel.OTPHash = hashedOTP
	signupPendingModel.ExpiresAt = time.Now().Add(2 * time.Minute)

	existingSignupPending, err := c.service.FindSignupPendingRequest(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if existingSignupPending == nil {
		err = c.service.CreateSignupPending(ctx, signupPendingModel)
		if err != nil {
			return nil, common.HandleResponseError(c.logger, domainerror.ErrSendingOTP)
		}
		go c.SendEmail(signupPendingModel.Email, otp)
		return &common.Response[SignupInitResponse]{
			Body: SignupInitResponse{
				Message: "OTP Sent Successfully",
			},
		}, nil
	} else {
		existingSignupPending.OTPHash = hashedOTP
		expiresAt := time.Now().Add(5 * time.Minute)
		existingSignupPending.ExpiresAt = expiresAt
		err = c.service.UpdateSignupPending(ctx, existingSignupPending)
		if err != nil {
			return nil, common.HandleResponseError(c.logger, domainerror.ErrSendingOTP)
		}
		go c.SendEmail(signupPendingModel.Email, otp)
	}
	return &common.Response[SignupInitResponse]{
		Body: SignupInitResponse{
			Message: "OTP Sent Successfully",
		},
	}, nil
}

func (c *Controller) HandleCreateUser(
	ctx context.Context,
	input *common.Request[CreateUserRequest],
) (*common.Response[common.MessageOnlyWithID], error) {

	hashedPassword, err := HashPassword(input.Body.Password)
	if err != nil {
		c.logger.Error("[user] error: HashPassword ::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInternal)
	}
	input.Body.Password = hashedPassword
	userModel, _ := input.Body.ToModel()
	signupPending, err := c.service.FindSignupPendingRequest(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if signupPending == nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrSignupInitRequestNotFound)
	}
	if signupPending.ExpiresAt.Before(time.Now()) {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrOTPExpired)
	}
	if !CheckPasswordHash(input.Body.OTP, signupPending.OTPHash) {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidOTP)
	}
	userModel.IsVerified = true
	newUser, err := c.service.CreateUser(ctx, userModel, signupPending.ID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	return &common.Response[common.MessageOnlyWithID]{
		Body: common.MessageOnlyWithID{
			Message: "user Created Successfully",
			ID:      newUser.ID,
		},
	}, nil
}

func (c *Controller) HandleFindUserByID(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.Response[UserResponse], error) {
	id := input.ID
	if id == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}
	user, err := c.service.FindUserByID(ctx, id)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	res := UserResponse{}
	return &common.Response[UserResponse]{
		Body: utils.SafeDeref(res.FromModel(user)),
	}, nil
}

func (c *Controller) HandleLogin(
	ctx context.Context,
	input *common.Request[LoginUserRequest],
) (*common.ResponseWithCookie[LoginUserResponse], error) {

	user, err := c.service.FindUserByEmail(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if !CheckPasswordHash(input.Body.Password, user.Password) {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidCredentials)
	}

	accessToken, refreshToken, err := utils.GenerateAccessAndRefreshToken(user.ID, user.Role)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrFailedToGenerateToken)
	}

	user.RefreshToken = refreshToken
	err = c.service.UpdateUser(ctx, user)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	cookie := &http.Cookie{
		Name:     "refresh_token",
		Value:    refreshToken,
		Path:     "/",
		MaxAge:   7 * 24 * 3600,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	res := LoginUserResponse{}
	respData := res.FromModel(user, accessToken)

	return &common.ResponseWithCookie[LoginUserResponse]{
		Body:      *respData,
		SetCookie: *cookie,
	}, nil
}

func (c *Controller) HandleLogout(
	ctx context.Context,
	input *common.RequestWithIDPathOnly,
) (*common.ResponseWithCookie[common.MessageOnly], error) { // 👈 Change return type here

	if err := c.service.Logout(ctx, input.ID); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	cookie := http.Cookie{
		Name:     "refresh_token",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	return &common.ResponseWithCookie[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Logged out successfully",
		},
		SetCookie: cookie,
	}, nil
}
