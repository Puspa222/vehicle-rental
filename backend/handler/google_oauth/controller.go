package google_oauth

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	domainerror "github.com/Puspa222/vehicle-rental/backend/packages/common/domain_error"
	"github.com/Puspa222/vehicle-rental/backend/packages/models"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/service/user"

	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)

// GoogleUserInfo represents the user info returned by Google's userinfo endpoint.
type GoogleUserInfo struct {
	ID            string `json:"id"`
	Email         string `json:"email"`
	VerifiedEmail bool   `json:"verified_email"`
	Name          string `json:"name"`
	Picture       string `json:"picture"`
}

type Controller struct {
	logger      framework.Logger
	userService *user.Service
	env         *framework.Env
	oauthConfig *oauth2.Config
}

func NewController(
	logger framework.Logger,
	userService *user.Service,
	env *framework.Env,
) *Controller {
	redirectURI := strings.Trim(env.GoogleRedirectURI, "\"")

	oauthConfig := &oauth2.Config{
		ClientID:     env.GoogleClientID,
		ClientSecret: env.GoogleClientSecret,
		RedirectURL:  redirectURI,
		Scopes: []string{
			"https://www.googleapis.com/auth/userinfo.email",
			"https://www.googleapis.com/auth/userinfo.profile",
		},
		Endpoint: google.Endpoint,
	}

	return &Controller{
		logger:      logger,
		userService: userService,
		env:         env,
		oauthConfig: oauthConfig,
	}
}

// generateState creates a cryptographically random state string for CSRF protection.
func generateState() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// GoogleLoginRequest holds optional query parameters for initiating login.
type GoogleLoginRequest struct {
	Role string `query:"role"`
}

// HandleGoogleLogin redirects the user to Google's OAuth consent screen.
func (c *Controller) HandleGoogleLogin(
	ctx context.Context,
	input *GoogleLoginRequest,
) (*common.ResponseAndRedirect[common.MessageOnly], error) {

	csrfToken, err := generateState()
	if err != nil {
		c.logger.Error("[google_oauth] error: generateState::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrGoogleOAuthFailed)
	}

	state := csrfToken
	if input != nil && input.Role != "" {
		state = fmt.Sprintf("%s:%s", csrfToken, strings.TrimSpace(input.Role))
	}

	url := c.oauthConfig.AuthCodeURL(state, oauth2.AccessTypeOffline)

	stateCookie := http.Cookie{
		Name:     "oauth_state",
		Value:    csrfToken,
		Path:     "/",
		MaxAge:   300, // 5 minutes
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	return &common.ResponseAndRedirect[common.MessageOnly]{
		Body: common.MessageOnly{
			Message: "Redirecting to Google",
		},
		Location:  url,
		SetCookie: stateCookie,
	}, nil
}

// GoogleCallbackRequest holds the query and cookie params from Google's OAuth callback.
type GoogleCallbackRequest struct {
	Code        string `query:"code" required:"true"`
	State       string `query:"state"`
	CookieState string `cookie:"oauth_state"`
}

// GoogleCallbackResponse is returned on successful Google OAuth login.
type GoogleCallbackResponse struct {
	ID          string `json:"id"`
	Email       string `json:"email"`
	FullName    string `json:"full_name"`
	Role        string `json:"role"`
	IsVerified  bool   `json:"is_verified"`
	AccessToken string `json:"access_token"`
}

// HandleGoogleCallback processes the OAuth callback from Google.
// It exchanges the auth code for tokens, fetches user info, creates/finds
// the user in the database, and issues JWT access + refresh tokens.
func (c *Controller) HandleGoogleCallback(
	ctx context.Context,
	input *GoogleCallbackRequest,
) (*common.ResponseWithCookie[GoogleCallbackResponse], error) {

	// Determine intended role and validate CSRF state
	targetRole := framework.RoleCustomer
	if input.State != "" {
		parts := strings.Split(input.State, ":")
		csrfToken := parts[0]
		if len(parts) > 1 {
			roleParam := strings.ToUpper(strings.TrimSpace(parts[1]))
			if roleParam == "PARTNER" || roleParam == framework.RoleBusinessOwner {
				targetRole = framework.RoleBusinessOwner
			}
		}

		if input.CookieState != "" && input.CookieState != csrfToken {
			c.logger.Error("[google_oauth] state mismatch: cookie=", input.CookieState, " param=", csrfToken)
			return nil, common.HandleResponseError(c.logger, domainerror.ErrGoogleOAuthStateMismatch)
		}
	}

	// Exchange the authorization code for an OAuth2 token
	token, err := c.oauthConfig.Exchange(ctx, input.Code)
	if err != nil {
		c.logger.Error("[google_oauth] error: token exchange::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrGoogleTokenExchange)
	}

	// Fetch user info from Google
	googleUser, err := c.fetchGoogleUserInfo(token.AccessToken)
	if err != nil {
		c.logger.Error("[google_oauth] error: fetch user info::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrGoogleUserInfo)
	}

	// Truncate full name to fit the 50-char DB constraint
	fullName := googleUser.Name
	if len(fullName) > 50 {
		fullName = fullName[:50]
	}

	// Find or create user in database
	userModel := &models.User{
		Email:        googleUser.Email,
		FullName:     fullName,
		Role:         targetRole,
		IsVerified:   googleUser.VerifiedEmail,
		AuthProvider: "google",
	}

	dbUser, err := c.userService.FindOrCreateGoogleUser(ctx, userModel)
	if err != nil {
		c.logger.Error("[google_oauth] error: find or create user::", err)
		return nil, common.HandleResponseError(c.logger, domainerror.ErrGoogleOAuthFailed)
	}

	// Generate JWT tokens
	accessToken, refreshToken, err := utils.GenerateAccessAndRefreshToken(dbUser.ID, dbUser.Role)
	if err != nil {
		return nil, common.HandleResponseError(c.logger, domainerror.ErrFailedToGenerateToken)
	}

	// Save refresh token
	dbUser.RefreshToken = refreshToken
	if err := c.userService.UpdateUser(ctx, dbUser); err != nil {
		return nil, common.HandleResponseError(c.logger, err)
	}

	cookie := http.Cookie{
		Name:     "refresh_token",
		Value:    refreshToken,
		Path:     "/",
		MaxAge:   7 * 24 * 3600,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	return &common.ResponseWithCookie[GoogleCallbackResponse]{
		Body: GoogleCallbackResponse{
			ID:          dbUser.ID,
			Email:       dbUser.Email,
			FullName:    dbUser.FullName,
			Role:        dbUser.Role,
			IsVerified:  dbUser.IsVerified,
			AccessToken: accessToken,
		},
		SetCookie: cookie,
	}, nil
}

// fetchGoogleUserInfo calls Google's userinfo API with the access token.
func (c *Controller) fetchGoogleUserInfo(accessToken string) (*GoogleUserInfo, error) {
	resp, err := http.Get(
		fmt.Sprintf("https://www.googleapis.com/oauth2/v2/userinfo?access_token=%s", accessToken),
	)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("google userinfo API returned %d: %s", resp.StatusCode, string(body))
	}

	var userInfo GoogleUserInfo
	if err := json.NewDecoder(resp.Body).Decode(&userInfo); err != nil {
		return nil, err
	}

	return &userInfo, nil
}
