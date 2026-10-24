# Rate Limiting Implementation

This document provides a comprehensive overview of the token-based rate limiting implemented in the backend service.

## Overview
We employ the **Token Bucket** algorithm using the standard `golang.org/x/time/rate` package. The rate limit is enforced on a per-user basis, identified by their `userID`, which is extracted from the JWT token via the `AuthenticationMiddleware`.

## Architecture

### 1. Middleware (`middlewares/rate_limiting.go`)
The core logic resides in `RateLimitingMiddleware`. 
- **Storage:** It maintains a concurrent-safe, in-memory Go map (`map[string]*rate.Limiter`) where the key is the `userID`.
- **Concurrency:** A `sync.Mutex` is used to prevent data races when multiple requests attempt to create a limiter for a user simultaneously.
- **Default configuration:** 
  - **Rate:** 5 requests per second.
  - **Burst Limit:** 10 requests maximum burst capacity.

### 2. Dependency Injection (`middlewares/module.go`)
The `RateLimitingMiddleware` is injected into the application's lifecycle using `uber-go/fx`. It is provided by `NewRateLimitingMiddleware` within the `middlewares` module.

### 3. Middleware Chain (`middlewares/protected_middleware.go`)
The rate limiting middleware is applied directly to protected routes via `GetProtectedMiddleware()`. It executes *after* the `AuthenticationMiddleware`, ensuring that the `user_id` context is already set and available for tracking.

## Usage & Behavior
When a user exceeds their allowed request limits:
- The middleware prevents the request from reaching the handler.
- It returns an `HTTP 429 Too Many Requests` status code.
- A JSON response is sent: `{"success": false, "message": "Too many requests. Please try again later."}`.

## Future Considerations
- **Scalability:** The current implementation uses an **in-memory** map. If the backend is horizontally scaled (multiple instances/pods), the rate limit will apply *per instance*. To enforce a global rate limit across all instances, this should be migrated to a centralized store like Redis.
- **Cleanup:** Unused token buckets are currently kept in memory indefinitely. For long-running services with a massive number of distinct users, implementing a cleanup mechanism (e.g., evicting stale limiters) might be necessary to optimize memory usage.
