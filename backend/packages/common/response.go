package common

import (
	"mime/multipart"
	"net/http"
)

type MultipartRequest[T any] struct {
	Body          T
	MultipartForm *multipart.Form
}

func (m *MultipartRequest[T]) GetFile(key string) (multipart.File, error) {
	if m.MultipartForm == nil || m.MultipartForm.File == nil {
		return nil, http.ErrMissingFile
	}

	files := m.MultipartForm.File[key]
	if len(files) == 0 {
		return nil, http.ErrMissingFile
	}

	return files[0].Open()
}

type EmptyRequest = struct{}
type EmptyResponse = struct{}

type Request[T any] struct {
	Body T `json:"body"`
}

type RequestWithIDAndPagination struct {
	ID string `json:"id" path:"id" required:"true"`
	Pagination
}

type CursorPagination struct {
	Before string `query:"before" required:"false"`
	After  string `query:"after" required:"false"`
	Limit  int    `query:"limit" required:"false" default:"20"`
}
type RequestWithIDAndCursor struct {
	ID string `json:"id" path:"id" required:"true"`
	CursorPagination
}

type RequestWithIDPathOnly struct {
	ID string `json:"id" path:"id" required:"true"`
}
type RequestWithIDQueryOnly struct {
	ID string `query:"id" required:"false"`
}

type RequestWithIDPath[T any] struct {
	Body T      `json:"body" required:"true"`
	ID   string `json:"id" path:"id" required:"true"`
}

type Response[T any] struct {
	Body T `json:"body"`
}
type ResponseWithCookie[T any] struct {
	SetCookie http.Cookie `header:"Set-Cookie"`
	Body      T           `json:"body"`
}

type ResponseData[T any] struct {
	Data T `json:"data"`
}

type ResponseWithData[T any] struct {
	Body ResponseData[T] `json:"body"`
}

type ResponseAndRedirect[T any] struct {
	Body      T           `json:"body"`
	Location  string      `header:"Location"`
	SetCookie http.Cookie `header:"Set-Cookie"`
}

// GoogleOAuthRedirectResponse is a redirect-only response used by the Google OAuth
// callback. It sets a Location header for the redirect and optionally a cookie.
// The Body is intentionally empty — the browser follows the redirect.
type GoogleOAuthRedirectResponse struct {
	Location  string      `header:"Location"`
	SetCookie http.Cookie `header:"Set-Cookie"`
}
type MessageOnly struct {
	Message string `json:"message"`
}

type MessageOnlyWithID struct {
	Message string `json:"message"`
	ID      string `json:"id"`
}

type DetailResult[T any] struct {
	Item T `json:"item"`
}

type ListResult[T any] struct {
	Items []T `json:"items"`
}

type PaginatedResult[T any] struct {
	Items         []T    `json:"items"`
	Total         int64  `json:"total"`
	HasNext       bool   `json:"has_next"`
	UnReadCount   int64  `json:"unread_count"`
	TotalPositive int64  `json:"total_positive,omitempty"`
	TotalNegative int64  `json:"total_negative,omitempty"`
	NextCursor    string `json:"next_cursor,omitempty"`
	BeforeCursor  string `json:"before_cursor,omitempty"`
	HasBefore     bool   `json:"has_before"`
}

type TodoPaginationResult[T any] struct {
	PaginatedResult[T]
	TotalAssignedCount int `json:"total_assigned_count"`
	DeadlineTodayCount int `json:"deadline_today_count"`
}
