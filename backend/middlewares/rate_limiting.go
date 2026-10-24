package middlewares

import (
	"net/http"
	"sync"

	"github.com/Puspa222/vehicle-rental/backend/packages/common"
	"github.com/Puspa222/vehicle-rental/backend/packages/pkg/framework"
	"github.com/danielgtaylor/huma/v2"
	"golang.org/x/time/rate"
)

type RateLimitingMiddleware struct {
	logger   framework.Logger
	limiters map[string]*rate.Limiter
	mu       sync.Mutex
	rate     rate.Limit
	burst    int
}

func NewRateLimitingMiddleware(logger framework.Logger) *RateLimitingMiddleware {
	return &RateLimitingMiddleware{
		logger:   logger,
		limiters: make(map[string]*rate.Limiter),
		rate:     rate.Limit(5), // 5 requests per second
		burst:    10,             // maximum burst of 10 requests
	}
}

type RateLimitingMiddlewareResponse func(ctx huma.Context, next func(huma.Context))

func (r *RateLimitingMiddleware) getLimiter(userID string) *rate.Limiter {
	r.mu.Lock()
	defer r.mu.Unlock()

	limiter, exists := r.limiters[userID]
	if !exists {
		limiter = rate.NewLimiter(r.rate, r.burst)
		r.limiters[userID] = limiter
	}

	return limiter
}

func (r *RateLimitingMiddleware) HandleRateLimiting() RateLimitingMiddlewareResponse {
	return func(ctx huma.Context, next func(huma.Context)) {

		userIDCtx := ctx.Context().Value(common.UserID)
		if userIDCtx == nil {
			// Fallback if not authenticated, shouldn't happen if placed after auth
			next(ctx)
			return
		}

		userID, ok := userIDCtx.(string)
		if !ok || userID == "" {
			next(ctx)
			return
		}

		limiter := r.getLimiter(userID)

		if !limiter.Allow() {
			r.logger.Warnf("Rate limit exceeded for user: %s", userID)
			ctx.SetStatus(http.StatusTooManyRequests)
			ctx.SetHeader("Content-Type", "application/json")
			_, _ = ctx.BodyWriter().Write([]byte(`{
				"success": false,
				"message": "Too many requests. Please try again later."
			}`))
			return
		}

		next(ctx)
	}
}
