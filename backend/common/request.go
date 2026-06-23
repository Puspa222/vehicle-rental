package common

type Request[T any] struct {
	Body T `json:"body"`
}

type EmptyRequest = struct{}
