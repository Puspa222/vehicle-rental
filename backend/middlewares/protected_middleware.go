package middlewares

import (
	"github.com/danielgtaylor/huma/v2"
)

type CommonMiddleware struct {
	// casbinMiddleware         *CasbinMiddleware
	authenticationMiddleware *AuthenticationMiddleware
}

func NewCommonMiddleware(
	// casbinMiddleware *CasbinMiddleware,
	authenticationMiddleware *AuthenticationMiddleware,
) *CommonMiddleware {
	return &CommonMiddleware{
		// casbinMiddleware,
		authenticationMiddleware,
	}
}

func (c *CommonMiddleware) GetProtectedMiddleware(resourceNames ...string) huma.Middlewares {
	return huma.Middlewares{
		c.authenticationMiddleware.HandleAuthentication(),
	}
}
