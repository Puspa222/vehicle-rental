package middlewares

import (
	"github.com/danielgtaylor/huma/v2"
)

type CommonMiddleware struct {
	authorizationMiddleware  *AuthorizationMiddleware
	authenticationMiddleware *AuthenticationMiddleware
}

func NewCommonMiddleware(
	authorizationMiddleware *AuthorizationMiddleware,
	authenticationMiddleware *AuthenticationMiddleware,
) *CommonMiddleware {
	return &CommonMiddleware{
		authorizationMiddleware,
		authenticationMiddleware,
	}
}

func (c *CommonMiddleware) GetProtectedMiddleware() huma.Middlewares {
	return huma.Middlewares{
		c.authenticationMiddleware.HandleAuthentication(),
		// c.authorizationMiddleware.HandleAuthorization(),
	}
}
