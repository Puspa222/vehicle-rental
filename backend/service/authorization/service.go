package authorization

import (
	"context"
	"fmt"
	"sync"

	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/utils"
	"github.com/Puspa222/vehicle-rental/backend/repository"
)

type Service struct {
	repo   *repository.AuthorizationRepository
	logger framework.Logger

	mutex       sync.RWMutex
	permissions map[string]struct{}
}

func NewService(
	repo *repository.AuthorizationRepository,
	logger framework.Logger,
) *Service {
	return &Service{
		repo:        repo,
		logger:      logger,
		permissions: make(map[string]struct{}),
	}
}

func permissionKey(
	role,
	resource,
	action string,
) string {

	return fmt.Sprintf("%s:%s:%s", utils.Lower(role), resource, action)
}

func (s *Service) LoadPermissions(
	ctx context.Context,
) error {

	rolePermissions, err := s.repo.GetRolePermissions(ctx)
	if err != nil {
		return err
	}

	cache := make(map[string]struct{})

	for _, permission := range rolePermissions {

		key := permissionKey(
			permission.Role,
			permission.Resource,
			permission.Action,
		)

		cache[key] = struct{}{}
	}

	s.mutex.Lock()
	s.permissions = cache
	s.mutex.Unlock()

	s.logger.Infof(
		"Loaded %d role permissions",
		len(cache),
	)

	return nil
}

func (s *Service) ReloadPermissions(
	ctx context.Context,
) error {

	return s.LoadPermissions(ctx)
}

func (s *Service) HasPermission(
	role,
	resource,
	action string,
) bool {

	key := permissionKey(
		role,
		resource,
		action,
	)
	s.logger.Info("key", key)

	s.mutex.RLock()
	defer s.mutex.RUnlock()

	_, ok := s.permissions[key]

	return ok
}
