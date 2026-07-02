package models

import (
	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/types/postgres"
	"gorm.io/gorm"
)

type RolePermission struct {
	postgres.ModelBaseWithOutDeletedAt
	Role     string `json:"role" gorm:"type:varchar(20);not null;uniqueIndex:idx_role_resource_action"`
	Resource string `json:"resource" gorm:"type:varchar(50);not null;uniqueIndex:idx_role_resource_action"`
	Action   string `json:"action" gorm:"type:varchar(50);not null;uniqueIndex:idx_role_resource_action"`
}

func (RolePermission) TableName() string {
	return "role_permissions"
}

func (rp *RolePermission) BeforeCreate(tx *gorm.DB) error {
	if rp.ID != "" {
		return nil
	}
	id, err := common.GenerateID()
	if err != nil {
		return err
	}
	rp.ID = id
	return nil
}
