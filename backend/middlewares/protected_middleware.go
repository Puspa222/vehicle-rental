package middlewares

import (
	"github.com/danielgtaylor/huma/v2"
)

type CommonMiddleware struct {
	authorizationMiddleware  *AuthorizationMiddleware
	authenticationMiddleware *AuthenticationMiddleware
	rateLimitingMiddleware   *RateLimitingMiddleware
}

func NewCommonMiddleware(
	authorizationMiddleware *AuthorizationMiddleware,
	authenticationMiddleware *AuthenticationMiddleware,
	rateLimitingMiddleware *RateLimitingMiddleware,
) *CommonMiddleware {
	return &CommonMiddleware{
		authorizationMiddleware,
		authenticationMiddleware,
		rateLimitingMiddleware,
	}
}

func (c *CommonMiddleware) GetProtectedMiddleware() huma.Middlewares {
	return huma.Middlewares{
		c.authenticationMiddleware.HandleAuthentication(),
		c.rateLimitingMiddleware.HandleRateLimiting(),
		// c.authorizationMiddleware.HandleAuthorization(),
	}
}
