package user

import (
	"context"
	"crypto/rand"
	"crypto/tls"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"net/smtp"
	"time"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/business_detail"
	"github.com/Puspa222/vehicle-rental/backend/service/notification"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
	"golang.org/x/crypto/bcrypt"
)

type Controller struct {
	logger                framework.Logger
	service               *user.Service
	env                   *framework.Env
	businessDetailService *business_detail.Service
	notificationService   *notification.Service
}

func NewController(
	logger framework.Logger,
	service *user.Service,
	env *framework.Env,
	businessDetailService *business_detail.Service,
	notificationService *notification.Service,
) *Controller {
	return &Controller{
		logger,
		service,
		env,
		businessDetailService,
		notificationService,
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

func (c *Controller) buildOTPMessageForEmail(email, otp string) []byte {
	return []byte(fmt.Sprintf(
		"From: Sarathi <%s>\r\n"+
			"To: %s\r\n"+
			"Subject: Sarathi Verification Code\r\n"+
			"MIME-Version: 1.0\r\n"+
			"Content-Type: text/plain; charset=\"UTF-8\"\r\n"+
			"\r\n"+
			"Hello,\r\n\r\n"+
			"You requested a verification code for Sarathi.\r\n\r\n"+
			"Your One-Time Password (OTP) is: %s\r\n\r\n"+
			"This code will expire in 4 minutes.\r\n\r\n"+
			"If you did not request this, please ignore this email.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team\r\n",
		c.env.OTP_Gmail,
		email,
		otp,
	))
}

func (c *Controller) buildForgotPasswordOTPMessageForEmail(email, otp string) []byte {
	return []byte(fmt.Sprintf(
		"From: Sarathi <%s>\r\n"+
			"To: %s\r\n"+
			"Subject: Sarathi Forgot Password Code\r\n"+
			"MIME-Version: 1.0\r\n"+
			"Content-Type: text/plain; charset=\"UTF-8\"\r\n"+
			"\r\n"+
			"Hello,\r\n\r\n"+
			"You requested to forgot password in Sarathi.\r\n\r\n"+
			"Your One-Time Password (OTP) is: %s\r\n\r\n"+
			"This code will expire in 4 minutes.\r\n\r\n"+
			"If you did not request this, please ignore this email.\r\n\r\n"+
			"Regards,\r\n"+
			"Sarathi Team\r\n",
		c.env.OTP_Gmail,
		email,
		otp,
	))
}

func (c *Controller) sendOTPEmail(email string, message []byte) error {
	host := "smtp.gmail.com"
	port := "465" // 💡 Implicit TLS Port
	address := host + ":" + port

	auth := smtp.PlainAuth(
		"",
		c.env.OTP_Gmail,
		c.env.GoogleMailPassword,
		host,
	)

	tlsConfig := &tls.Config{
		InsecureSkipVerify: false,
		ServerName:         host,
	}

	conn, err := tls.Dial("tcp", address, tlsConfig)
	if err != nil {
		c.logger.Error("[user] TLS Dial error: ", err)
		return domainerror.ErrInternal
	}
	defer conn.Close()

	// Wrap connection in an SMTP client
	client, err := smtp.NewClient(conn, host)
	if err != nil {
		c.logger.Error("[user] SMTP Client error: ", err)
		return domainerror.ErrInternal
	}
	defer client.Quit()

	// Authenticate safely over TLS
	if err = client.Auth(auth); err != nil {
		c.logger.Error("[user] SMTP Auth error: ", err)
		return domainerror.ErrInternal
	}

	// Set envelope sender
	if err = client.Mail(c.env.OTP_Gmail); err != nil {
		c.logger.Error("[user] SMTP Mail From error: ", err)
		return domainerror.ErrInternal
	}

	// Set recipient
	if err = client.Rcpt(email); err != nil {
		c.logger.Error("[user] SMTP Recipient error: ", err)
		return domainerror.ErrInternal
	}

	// Write stream data
	w, err := client.Data()
	if err != nil {
		c.logger.Error("[user] SMTP Data command error: ", err)
		return domainerror.ErrInternal
	}

	_, err = w.Write(message)
	if err != nil {
		c.logger.Error("[user] SMTP Write error: ", err)
		return domainerror.ErrInternal
	}

	err = w.Close()
	if err != nil {
		c.logger.Error("[user] SMTP Close error: ", err)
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
	signupPendingModel.ExpiresAt = time.Now().Add(4 * time.Minute)

	existingSignupPending, err := c.service.FindSignupPendingRequest(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	if existingSignupPending == nil {
		err = c.service.CreateSignupPending(ctx, signupPendingModel)
		if err != nil {
			return nil, common.HandleResponseError(c.logger, domainerror.ErrSendingOTP)
		}
		message := c.buildOTPMessageForEmail(signupPendingModel.Email, otp)
		go func() {
			if err := c.sendOTPEmail(signupPendingModel.Email, message); err != nil {
				c.logger.Error(err)
			}
		}()
		return &common.Response[SignupInitResponse]{
			Body: SignupInitResponse{
				Message: "OTP Sent Successfully",
			},
		}, nil
	} else {
		existingSignupPending.OTPHash = hashedOTP
		existingSignupPending.ExpiresAt = time.Now().Add(4 * time.Minute)
		err = c.service.UpdateSignupPending(ctx, existingSignupPending)
		if err != nil {
			return nil, common.HandleResponseError(c.logger, domainerror.ErrSendingOTP)
		}
	}

	emailTo := signupPendingModel.Email
	go func(targetEmail, rawOTP string) {
		if err := c.notificationService.SendOTP(context.Background(), targetEmail, rawOTP); err != nil {
			c.logger.Error("[user] error: SendOTP ::", err)
		}
	}(emailTo, otp)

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

func (c *Controller) HandleFindAllUsers(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[[]UserResponse], error) {
	users, err := c.service.FindAllUsers(ctx)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	resList := make([]UserResponse, 0)
	dummyRes := UserResponse{}
	for _, u := range users {
		if mapped := dummyRes.FromModel(u); mapped != nil {
			resList = append(resList, *mapped)
		}
	}
	return &common.Response[[]UserResponse]{
		Body: resList,
	}, nil
}

func (c *Controller) HandleLogin(
	ctx context.Context,
	input *common.Request[LoginUserRequest],
) (*common.ResponseWithCookie[LoginUserResponse], error) {

	user, err := c.service.FindUserByEmail(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidCredentials)
	}
	if user == nil || !CheckPasswordHash(input.Body.Password, user.Password) {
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

func (c *Controller) HandleAdminLogin(
	ctx context.Context,
	input *common.Request[LoginUserRequest],
) (*common.ResponseWithCookie[LoginUserResponse], error) {
	email := input.Body.Email
	password := input.Body.Password
	if email == "" || password == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidInput)
	}
	user, err := c.service.FindUserByEmail(ctx, email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidCredentials)
	}
	if user == nil ||
		user.Role != framework.RoleAdmin ||
		!CheckPasswordHash(password, user.Password) {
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
	input *common.EmptyRequest,
) (*common.ResponseWithCookie[common.MessageOnly], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}
	if err := c.service.Logout(ctx, userID); err != nil {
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

func (c *Controller) HandleRefreshAccessToken(
	ctx context.Context,
	input *RefreshTokenRequest,
) (*common.ResponseWithCookie[RefreshAccessTokenResponse], error) {

	refreshToken := input.RefreshToken

	if refreshToken == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalideRefreshToken)
	}
	claims, err := utils.VerifyToken(
		refreshToken,
		[]byte(c.env.RefreshSecret),
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidToken)
	}

	user, err := c.service.FindUserByID(ctx, claims.UserID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	if user == nil || refreshToken != user.RefreshToken {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalideRefreshToken)
	}

	accessToken, newRefreshToken, err := utils.GenerateAccessAndRefreshToken(
		user.ID,
		user.Role,
	)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrFailedToGenerateToken)
	}

	user.RefreshToken = newRefreshToken
	err = c.service.UpdateUser(ctx, user)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	cookie := http.Cookie{
		Name:     "refresh_token",
		Value:    newRefreshToken,
		Path:     "/",
		MaxAge:   7 * 24 * 3600,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	resp := RefreshAccessTokenResponse{
		AccessToken: accessToken,
	}

	return &common.ResponseWithCookie[RefreshAccessTokenResponse]{
		Body:      resp,
		SetCookie: cookie,
	}, nil
}

func (c *Controller) HandleWhoAmI(
	ctx context.Context,
	input *common.EmptyRequest,
) (*common.Response[WhoAmIResponse], error) {

	userID := common.GetUserIDFromContext(ctx)
	if userID == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrUserIDRequired)
	}

	user, err := c.service.FindUserByID(ctx, userID)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	var businessDetail *models.BusinessDetail

	if user.Role == framework.RoleBusinessOwner {
		businessDetail, err = c.businessDetailService.FindBusinessDetailByUserID(ctx, userID)
		if err != nil {
			if !errors.Is(err, domainerror.ErrBusinessDetailDoesNotExist) {
				return nil, common.HandleResponseError(c.logger, err)
			}
			// No business detail yet
			businessDetail = nil
		}
	}

	resp := (&WhoAmIResponse{}).FromModel(user, businessDetail)

	return &common.Response[WhoAmIResponse]{
		Body: *resp,
	}, nil
}

func (c *Controller) HandleForgotPasswordInit(
	ctx context.Context,
	input *common.Request[ForgotPasswordInitRequest],
) (*common.Response[common.MessageOnly], error) {
	user, err := c.service.FindUserByEmail(ctx, input.Body.Email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	//not showing user doesn't exist error since hackers might know this info, and preventing to go further
	if user == nil {
		return &common.Response[common.MessageOnly]{
			Body: common.MessageOnly{
				Message: "OTP sent successfully.",
			},
		}, nil
	}
	forgotPasswordOTP, err := c.GenerateOtp()
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	hashedOTP, err := HashPassword(forgotPasswordOTP)
	if err != nil {
		c.logger.Error("[user] error: HashOTP ::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInternal)
	}
	forgotPasswordModel := models.ForgotPassword{}
	forgotPasswordModel.Email = input.Body.Email
	forgotPasswordModel.OTPHash = hashedOTP
	forgotPasswordModel.ExpiresAt = time.Now().Add(4 * time.Minute)
	if err := c.service.UpsertForgotPassword(ctx, &forgotPasswordModel); err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInternal)
	}
	message := c.buildForgotPasswordOTPMessageForEmail(input.Body.Email, forgotPasswordOTP)
	go func() {
		if err := c.sendOTPEmail(input.Body.Email, message); err != nil {
			c.logger.Error(err)
		}
	}()
	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "OTP sent successfully.",
		},
	}, nil
}

func (c *Controller) HandleForgotPassword(
	ctx context.Context,
	input *common.Request[ForgotPasswordRequest],
) (*common.Response[common.MessageOnly], error) {
	if input.Body.Email == "" || input.Body.OTP == "" || input.Body.NewPassword == "" {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidInput)
	}
	email := input.Body.Email
	otp := input.Body.OTP
	user, err := c.service.FindUserByEmail(ctx, email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	//not showing user doesn't exist error since hackers might know this info, and preventing to go further
	if user == nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidOTP)
	}
	forgotPassword, err := c.service.FindForgotPassword(ctx, email)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if forgotPassword == nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrForgotPasswordInitNotFount)
	}
	if forgotPassword.ExpiresAt.Before(time.Now()) {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrOTPExpired)
	}
	if !CheckPasswordHash(otp, forgotPassword.OTPHash) {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInvalidOTP)
	}
	hashedPassword, err := HashPassword(input.Body.NewPassword)
	if err != nil {
		c.logger.Error("[user] error: HashPassword ::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrInternal)
	}
	user.Password = hashedPassword
	user.RefreshToken = ""
	if err := c.service.UpdateUser(ctx, user); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	if err := c.service.ResetPassword(ctx, user, forgotPassword.ID); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}
	return &common.Response[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Password Reset Successfully",
		},
	}, nil
}
