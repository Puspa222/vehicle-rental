package user

import (
	"context"

	"github.com/Puspa222/vehicle-rental/backend/common"
	"github.com/Puspa222/vehicle-rental/backend/service/user"
)

type Controller struct {
	service *user.Service
}

func NewController(service *user.Service) *Controller {
	return &Controller{
		service: service,
	}
}

func (c *Controller) HandleCreateUser(
	ctx context.Context,
	input *common.Request[CreateUserRequest],
) (*common.Response[UserCreateResponse], error) {

	err := c.service.CreateUser(input.Body.Name, input.Body.Email)
	if err != nil {
		return nil, err
	}

	return &common.Response[UserCreateResponse]{
		Body: UserCreateResponse{
			Message: "User created successfully",
		},
	}, nil
}
