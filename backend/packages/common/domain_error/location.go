package domainerror

import "github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"

var (
	ErrGetDataFailed = errorz.ErrInternal.Wrap("Failed to get data")
)
