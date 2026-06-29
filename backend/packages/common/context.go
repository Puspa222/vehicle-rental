package common

import "context"

func GetUserIDFromContext(ctx context.Context) string {
	userID := ""
	if id, ok := ctx.Value(UserID).(string); ok {
		userID = id
	}
	return userID
}

func GetUserRoleFromContext(ctx context.Context) string {
	userRole := ""
	if role, ok := ctx.Value(Role).(string); ok {
		userRole = role
	}
	return userRole
}
