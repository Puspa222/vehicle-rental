package errorz

import (
	"errors"
	"fmt"
	"net/http"
)

var (
	ErrAuthenticationTokenRequired = errors.New("authentication token required")
	ErrInvalidTokenFormat          = errors.New("invalid token format")
	ErrAuthenticationFailed        = errors.New("authentication failed")
	ErrAuthorizationTokenNotPassed = errors.New("authorization token not passed")
	ErrEmptyTokenPassed            = errors.New("empty token passed")
	ErrPageRequired                = errors.New("page is required")
	ErrLimitRequired               = errors.New("limit is required")
	ErrDatabaseConnectionFailed    = errors.New("database connection failed")
	ErrIDGenerationFailed          = errors.New("ID generation failed")
	ErrInvalidUserRole             = errors.New("invalid user role")
)

var (
	ErrNotFound = ConfigError{
		Code:    http.StatusNotFound,
		Message: "NOT FOUND",
	}
	ErrAlreadyExists = ConfigError{
		Code:    http.StatusConflict,
		Message: "ALREADY EXISTS",
	}
	ErrPermissionDenied = ConfigError{
		Code:    http.StatusForbidden,
		Message: "PERMISSION DENIED",
	}
	ErrUnauthenticated = ConfigError{
		Code:    http.StatusUnauthorized,
		Message: "UNAUTHENTICATED",
	}
	ErrInternal = ConfigError{
		Code:    http.StatusInternalServerError,
		Message: "INTERNAL ERROR",
	}
	ErrInvalidArgument = ConfigError{
		Code:    http.StatusBadRequest,
		Message: "INVALID ARGUMENT",
	}
	ErrBadRequest = ConfigError{
		Code:    http.StatusBadRequest,
		Message: "BAD REQUEST",
	}
	ErrInternalServerError = ConfigError{
		Code:    http.StatusInternalServerError,
		Message: "INTERNAL SERVER ERROR",
	}
	ErrUnauthorized = ConfigError{
		Code:    http.StatusUnauthorized,
		Message: "UNAUTHORIZED",
	}
	ErrForbidden = ConfigError{
		Code:    http.StatusForbidden,
		Message: "FORBIDDEN",
	}
	ErrConflict = ConfigError{
		Code:    http.StatusConflict,
		Message: "CONFLICT",
	}
	ErrTooManyRequests = ConfigError{
		Code:    http.StatusTooManyRequests,
		Message: "TOO MANY REQUESTS",
	}
	ErrServiceUnavailable = ConfigError{
		Code:    http.StatusServiceUnavailable,
		Message: "SERVICE UNAVAILABLE",
	}
	ErrGatewayTimeout = ConfigError{
		Code:    http.StatusGatewayTimeout,
		Message: "GATEWAY TIMEOUT",
	}
	ErrNotImplemented = ConfigError{
		Code:    http.StatusNotImplemented,
		Message: "NOT IMPLEMENTED",
	}
)

var (
	ErrUnprocessable           = ErrConfigUnprocessableEntity.Wrap("unprocessable entity")
	ErrInvalidTransactionState = errors.New("") // 503
)

func JoinError(child string, base error) error {
	if base.Error() == "" {
		return fmt.Errorf("%v%w", child, base)
	}
	return fmt.Errorf("%v %w", child, base)
}
