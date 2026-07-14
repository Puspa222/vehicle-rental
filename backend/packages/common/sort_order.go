package common

import (
	"strings"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/errorz"
)

type AscDesc string

const (
	ASC  AscDesc = "ASC"
	asc  AscDesc = "asc"
	DESC AscDesc = "DESC"
	desc AscDesc = "desc"
)

func (s AscDesc) String() string {
	return string(s)
}

func (s AscDesc) IsValid() bool {
	if s.String() == "" {
		return true
	}
	switch s {
	case ASC, DESC, asc, desc:
		return true
	}
	return false
}

func (s AscDesc) Value() AscDesc {
	if s.String() == "" {
		return DESC
	}
	return AscDesc(strings.ToUpper(s.String()))
}

var (
	ErrInvalidSortOrder = errorz.ErrBadRequest.Wrap("invalid sort order")
)

type SortOrder struct {
	AscDesc AscDesc `json:"sort" query:"sort" doc:"Asc or Desc" enum:"asc,desc"`
	OrderBy string  `json:"order_by" query:"order_by" doc:"Order By"`
}

func (s *SortOrder) IsValid() bool {
	return s.AscDesc.IsValid()
}

func (s *SortOrder) GetOrderBy() string {
	if s.OrderBy == "" {
		return "updated_at"
	}
	return s.OrderBy
}
