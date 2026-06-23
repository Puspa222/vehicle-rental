package common

type Response[T any] struct {
	Body T `json:"body"`
}
