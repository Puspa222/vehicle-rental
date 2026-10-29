package domainerror

import "github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"

var (
	ErrSendingOTP            = errorz.ErrInternal.Wrap("error sending otp")
	ErrOTPExpired            = errorz.ErrBadRequest.Wrap("otp expired")
	ErrInvalidOTP            = errorz.ErrBadRequest.Wrap("otp does not match")
	ErrInvalidCredentials    = errorz.ErrUnauthorized.Wrap("invalid credentials")
	ErrInvalidToken          = errorz.ErrUnauthorized.Wrap("invalid token")
	ErrFailedToGenerateToken = errorz.ErrInternal.Wrap("failed to generate token")
	ErrInvalideRefreshToken  = errorz.ErrUnauthorized.Wrap("invalid refresh token")

	// Google OAuth errors
	ErrGoogleOAuthFailed     = errorz.ErrInternal.Wrap("google oauth failed")
	ErrGoogleOAuthStateMismatch = errorz.ErrBadRequest.Wrap("oauth state mismatch")
	ErrGoogleTokenExchange   = errorz.ErrInternal.Wrap("failed to exchange google auth code")
	ErrGoogleUserInfo        = errorz.ErrInternal.Wrap("failed to get google user info")
)
