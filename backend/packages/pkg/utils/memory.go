package utils

func SafeDeref[T any](ptr *T) T {
	var initial T
	if ptr != nil {
		return *ptr
	}
	return initial
}

func SafePtr[T any](v T) *T {
	return &v
}
