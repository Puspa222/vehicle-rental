package errorz

import (
	"errors"
	"fmt"
	"net/http"
	"strings"
)

type ConfigError struct {
	Code    int    `json:"error_code"`
	Message string `json:"error_message"`
}

func (e *ConfigError) Error() string {
	return e.Message
}

func (e *ConfigError) Is(target error) bool {
	var c *ConfigError
	if ok := errors.As(target, &c); ok {
		return e.Code == c.Code
	}
	return false
}

func (e *ConfigError) Wrap(msg string) error {
	if strings.TrimSpace(e.Message) == "" {
		return errors.New(msg)
	}
	return fmt.Errorf("%w: %s", e, msg)
}

func (e *ConfigError) GetError() error {
	switch e.Code {
	case http.StatusNotFound:
		return &ErrNotFound
	case http.StatusInternalServerError:
		return &ErrInternal
	case http.StatusBadRequest:
		return &ErrBadRequest
	case http.StatusUnauthorized:
		return &ErrUnauthorized
	case http.StatusForbidden:
		return &ErrForbidden
	case http.StatusConflict:
		return &ErrConflict
	default:
		return &ErrInternal
	}
}

var (
	ErrConfigNotFound             = &ConfigError{Code: http.StatusNotFound, Message: "not found"}
	ErrConfigInternalServerError  = &ConfigError{Code: http.StatusInternalServerError, Message: "internal server error"}
	ErrConfigBadRequest           = &ConfigError{Code: http.StatusBadRequest, Message: "bad request"}
	ErrConfigUnauthorized         = &ConfigError{Code: http.StatusUnauthorized, Message: "unauthorized"}
	ErrConfigForbidden            = &ConfigError{Code: http.StatusForbidden, Message: "forbidden"}
	ErrConfigConflict             = &ConfigError{Code: http.StatusConflict, Message: "conflict"}
	ErrConfigTooManyRequests      = &ConfigError{Code: http.StatusTooManyRequests, Message: "too many requests"}
	ErrConfigServiceUnavailable   = &ConfigError{Code: http.StatusServiceUnavailable, Message: "service unavailable"}
	ErrConfigGatewayTimeout       = &ConfigError{Code: http.StatusGatewayTimeout, Message: "gateway timeout"}
	ErrConfigNotImplemented       = &ConfigError{Code: http.StatusNotImplemented, Message: "not implemented"}
	ErrConfigRequestTimeout       = &ConfigError{Code: http.StatusRequestTimeout, Message: "request timeout"}
	ErrConfigMethodNotAllowed     = &ConfigError{Code: http.StatusMethodNotAllowed, Message: "method not allowed"}
	ErrConfigUnsupportedMediaType = &ConfigError{Code: http.StatusUnsupportedMediaType, Message: "unsupported media type"}
	ErrConfigUnprocessableEntity  = &ConfigError{Code: http.StatusUnprocessableEntity, Message: "unprocessable entity"}
)
