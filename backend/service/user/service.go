package user

import (
	"github.com/Puspa222/vehicle-rental/backend/model"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo *repository.UserRepository
}

func NewService(repo *repository.UserRepository) *Service {
	return &Service{repo: repo}
}

func (s *Service) CreateUser(name, email string) error {
	user := &model.User{
		Name:  name,
		Email: email,
	}

	return s.repo.Create(user)
}
