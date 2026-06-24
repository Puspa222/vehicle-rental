package common

import (
	"errors"
	"reflect"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/danielgtaylor/huma/v2"
	"github.com/getsentry/sentry-go"
	"github.com/go-sql-driver/mysql"
	"gorm.io/gorm"
)

var (
	ErrPageMinLimit = errorz.ErrBadRequest.Wrap("page limit should be greater than or equal to 0")
	ErrPageMinPage  = errorz.ErrBadRequest.Wrap("page number should be greater than 0")
	ErrPageMaxLimit = errorz.ErrBadRequest.Wrap("page limit should be less than or equal to 50")
	ErrPagination   = errorz.ErrBadRequest.Wrap("pagination error")
	ErrEnum         = errorz.ErrBadRequest.Wrap("enum error")
)

// list static errors to filter
var exceptStaticError = []error{
	gorm.ErrRecordNotFound,
	&errorz.ErrBadRequest,
	&errorz.ErrUnauthorized,
	&errorz.ErrForbidden,
	&errorz.ErrNotFound,
	&errorz.ErrConflict,
	errorz.ErrUnprocessable,
}

// list dyanmic errors to filter
var exceptDynamicError = []error{}

// list SQL errors to filter
var exceptSQLError = []uint16{
	1062, // duplicate entry
}

var errSql *mysql.MySQLError

func HandleResponseError(logger framework.Logger, err error, errs ...error) huma.StatusError {
	var statusError huma.StatusError = nil
	if len(errs) == 0 {
		errs = append(errs, err)
	}
	switch {
	case errorz.ErrBadRequest.Is(err):
		statusError = huma.Error400BadRequest(err.Error(), errs...)

	case errorz.ErrUnauthorized.Is(err):
		statusError = huma.Error401Unauthorized(err.Error(), errs...)

	case errorz.ErrForbidden.Is(err):
		statusError = huma.Error403Forbidden(err.Error(), errs...)

	case errorz.ErrNotFound.Is(err):
		statusError = huma.Error404NotFound(err.Error(), errs...)

	case errorz.ErrConflict.Is(err):
		statusError = huma.Error409Conflict(err.Error(), errs...)

	case errorz.ErrConfigUnprocessableEntity.Is(err):
		statusError = huma.Error422UnprocessableEntity(err.Error(), errs...)

	case errorz.ErrInternal.Is(err):
		statusError = huma.Error500InternalServerError(err.Error(), errs...)

	}
	logger.Infoln("status error::", statusError, "error::", err, "errs::", errs)
	logErrorInSentry(err)
	if statusError != nil {
		return statusError
	}
	return huma.Error500InternalServerError(err.Error(), errs...)
}

func logErrorInSentry(err error) {
	for _, e := range exceptStaticError {
		if errors.Is(err, e) {
			return
		}
	}

	for _, e := range exceptDynamicError {
		if reflect.TypeOf(e) == reflect.TypeOf(err) {
			return
		}
	}

	if errors.As(err, &errSql) {
		for _, code := range exceptSQLError {
			if code == errSql.Number {
				return
			}
		}
	}

	sentry.CaptureException(err)
}
