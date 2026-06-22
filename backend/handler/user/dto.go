package user

type CreateUserRequest struct {
	Name  string `json:"name"`
	Email string `json:"email"`
}
type UserCreateResponse struct {
	Message string `json:"message"`
	ID      string `json:"id"`
}
