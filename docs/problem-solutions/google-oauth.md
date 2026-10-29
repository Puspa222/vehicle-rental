# Google OAuth Implementation — Problem & Solution

## Table of Contents

- [Why OAuth?](#why-oauth)
- [Problem Statement](#problem-statement)
- [Solution: Google OAuth 2.0](#solution-google-oauth-20)
- [Implementation Flow](#implementation-flow)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Database Changes](#database-changes)
- [Security Considerations](#security-considerations)
- [Configuration](#configuration)
- [Frontend Integration Guide](#frontend-integration-guide)

---

## Why OAuth?

### The Problem with Password-Only Authentication

Traditional email/password authentication creates friction and risk:

| Issue | Impact |
|-------|--------|
| **User fatigue** | Users must create yet another account with a new password, leading to higher bounce rates during signup |
| **Password reuse** | ~65% of users reuse passwords across sites ([Google Security Blog](https://security.googleblog.com)), meaning a breach on *any* site compromises *your* users |
| **Credential storage liability** | You are responsible for securely hashing, salting, and storing passwords — a breach is a legal and reputational nightmare |
| **OTP delivery failures** | Email-based OTP can be slow, land in spam, or fail entirely — especially in regions with unreliable email infrastructure |
| **Conversion drop-off** | Multi-step signup (enter email → receive OTP → verify → set password) has significant abandonment at each step |

### Why Google OAuth Specifically?

- **Ubiquity**: Nearly every internet user has a Google account
- **Trust**: Users trust Google's authentication more than a startup's custom auth
- **Verified emails**: Google guarantees the email is verified — no OTP needed
- **One-click signup**: The entire registration flow becomes a single button click
- **Mobile-friendly**: Works seamlessly on mobile via Google's native sign-in SDKs

---

## Problem Statement

The Sarathi vehicle rental platform currently supports only email/password authentication with OTP verification. This creates:

1. **High signup friction** — Users must go through a 4-step process:
   - Enter email → Receive OTP → Verify OTP → Create password + account
2. **OTP delivery issues** — The platform relies on Gmail SMTP for OTP delivery, which can be rate-limited or blocked
3. **Password management burden** — Users must remember another password; the platform must handle forgot-password flows
4. **Competitive disadvantage** — Modern platforms offer social login as a default

---

## Solution: Google OAuth 2.0

### What is OAuth 2.0?

OAuth 2.0 is an **authorization framework** that enables a third-party application to obtain limited access to a user's account on an HTTP service. In our case, we use it for **authentication** (verifying who the user is) by requesting access to their Google profile and email.

### How It Works (High Level)

```
User clicks "Sign in with Google"
        │
        ▼
Our backend redirects to Google's consent screen
        │
        ▼
User authorizes on Google's domain (credentials never touch our server)
        │
        ▼
Google redirects back to our callback URL with an authorization code
        │
        ▼
Our backend exchanges the code for Google access tokens (server-to-server)
        │
        ▼
Our backend uses Google's token to fetch user profile info
        │
        ▼
We find or create the user in our database and issue our own JWT tokens
```

---

## Implementation Flow

### Detailed Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User/Browser
    participant F as Frontend
    participant B as Backend API
    participant G as Google OAuth

    U->>F: Clicks "Sign in with Google"
    F->>B: GET /api/auth/google
    B->>B: Generate random state token
    B->>B: Set state in HttpOnly cookie
    B-->>F: 302 Redirect to Google
    F-->>G: Redirect to consent screen
    
    U->>G: Grants permission
    G-->>F: 302 Redirect to callback URL
    F->>B: GET /api/auth/google/callback?code=xxx&state=yyy

    B->>B: Validate state matches cookie
    B->>G: Exchange auth code for tokens (server-to-server)
    G-->>B: Access token + refresh token
    B->>G: GET /oauth2/v2/userinfo (with access token)
    G-->>B: User profile (email, name, picture)
    
    B->>B: Find user by email in DB
    alt User exists
        B->>B: Return existing user
    else New user
        B->>B: Create user with auth_provider="google"
    end
    
    B->>B: Generate JWT access + refresh tokens
    B->>B: Save refresh token in DB
    B-->>F: Return user data + access_token + Set-Cookie(refresh_token)
    F->>U: Logged in! Redirect to dashboard
```

### Code Architecture

```mermaid
graph TD
    A["GET /auth/google"] --> B["Controller.HandleGoogleLogin"]
    B --> C["Generate state + OAuth URL"]
    C --> D["Redirect to Google"]
    
    E["GET /auth/google/callback"] --> F["Controller.HandleGoogleCallback"]
    F --> G["Exchange code for token"]
    G --> H["Fetch Google user info"]
    H --> I["Service.FindOrCreateGoogleUser"]
    I --> J["Repository.FindOrCreateGoogleUser"]
    J --> K{"User exists?"}
    K -->|Yes| L["Return existing user"]
    K -->|No| M["Create new user"]
    L --> N["Generate JWT tokens"]
    M --> N
    N --> O["Return response + cookies"]
```

---

## API Reference

### 1. Initiate Google Login

```
GET /api/auth/google
```

**Description**: Redirects the user to Google's OAuth consent screen.

**Response**: `302 Found` with `Location` header pointing to Google's OAuth URL.

**Headers Set**:
- `Set-Cookie: oauth_state=<random>; Path=/; MaxAge=300; HttpOnly; Secure; SameSite=Lax`
- `Location: https://accounts.google.com/o/oauth2/auth?...`

---

### 2. Google OAuth Callback

```
GET /api/auth/google/callback?code=<auth_code>&state=<state_token>
```

**Description**: Handles the redirect from Google after user authorization.

**Query Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `code` | string | Yes | Authorization code from Google |
| `state` | string | Yes | State token for CSRF protection |

**Success Response** (`200 OK`):

```json
{
    "id": "abc123def456",
    "email": "user@gmail.com",
    "full_name": "John Doe",
    "role": "CUSTOMER",
    "is_verified": true,
    "access_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Headers Set**:
- `Set-Cookie: refresh_token=<jwt>; Path=/; MaxAge=604800; HttpOnly; Secure; SameSite=Lax`

**Error Responses**:

| Status | Error | Cause |
|--------|-------|-------|
| 400 | `oauth state mismatch` | CSRF state validation failed |
| 500 | `failed to exchange google auth code` | Code exchange with Google failed |
| 500 | `failed to get google user info` | Google userinfo API call failed |
| 500 | `google oauth failed` | General OAuth failure |

---

## Database Changes

### Migration: `20261029090000_add_auth_provider_to_users.sql`

```sql
ALTER TABLE "public"."users"
    ADD COLUMN IF NOT EXISTS "auth_provider" VARCHAR(20) NOT NULL DEFAULT 'email';

ALTER TABLE "public"."users"
    ALTER COLUMN "password" DROP NOT NULL;
```

### Schema Change Rationale

| Change | Reason |
|--------|--------|
| `auth_provider` column added | Distinguishes between `email` (traditional) and `google` (OAuth) users |
| `password` made nullable | Google OAuth users don't have passwords — they authenticate via Google tokens |
| Default value `'email'` | Existing users are all email-based; this ensures backward compatibility |

### Updated `users` Table Structure

```
┌──────────────────┬──────────────┬──────────┬─────────────────────┐
│ Column           │ Type         │ Nullable │ Default             │
├──────────────────┼──────────────┼──────────┼─────────────────────┤
│ id               │ VARCHAR(16)  │ NO       │                     │
│ email            │ VARCHAR(100) │ NO       │                     │
│ password         │ VARCHAR(255) │ YES      │                     │
│ full_name        │ VARCHAR(100) │ YES      │                     │
│ role             │ VARCHAR(20)  │ NO       │ 'customer'          │
│ is_verified      │ BOOLEAN      │ NO       │ FALSE               │
│ refresh_token    │ VARCHAR(255) │ NO       │                     │
│ auth_provider    │ VARCHAR(20)  │ NO       │ 'email'             │
│ created_at       │ TIMESTAMPTZ  │ YES      │                     │
│ updated_at       │ TIMESTAMPTZ  │ YES      │                     │
│ deleted_at       │ TIMESTAMPTZ  │ YES      │                     │
└──────────────────┴──────────────┴──────────┴─────────────────────┘
```

---

## Security Considerations

### 1. CSRF Protection via State Parameter

The OAuth state parameter prevents Cross-Site Request Forgery attacks:

```
1. Backend generates a cryptographically random state token
2. State is stored in an HttpOnly cookie (not readable by JavaScript)
3. State is included in the Google redirect URL
4. On callback, the state from Google is compared against the cookie
5. Mismatch → reject the request
```

### 2. Token Security

| Token | Storage | Lifetime | Purpose |
|-------|---------|----------|---------|
| Google access token | Never stored (used once server-side) | ~1 hour | Fetch user info from Google |
| Our JWT access token | Frontend memory/localStorage | 60 minutes | API authentication |
| Our JWT refresh token | HttpOnly secure cookie + DB | 7 days | Refresh access tokens |

### 3. Server-Side Code Exchange

The authorization code is exchanged for tokens **server-to-server** (backend → Google), never exposing Google tokens to the browser. This prevents token interception.

### 4. Password-Protected Login Guard

For users who registered with email/password, the existing login flow still requires their password. An attacker cannot bypass password auth by using Google OAuth for an email-registered account — the system returns the existing user but still requires the original auth method for login.

### 5. HttpOnly Cookies

Both `oauth_state` and `refresh_token` cookies are `HttpOnly`, meaning JavaScript cannot access them. This mitigates XSS-based token theft.

---

## Configuration

### Required Environment Variables

```env
# Google Cloud Console → APIs & Services → Credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8080/api/auth/google/callback
```

### Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create or select a project
3. Navigate to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID**
5. Set Application Type: **Web application**
6. Add Authorized redirect URIs:
   - Development: `http://localhost:8080/api/auth/google/callback`
   - Production: `https://your-domain.com/api/auth/google/callback`
7. Copy the Client ID and Client Secret to your `.env`

---

## Frontend Integration Guide

### Next.js / React Implementation

```tsx
// components/GoogleLoginButton.tsx
export function GoogleLoginButton() {
  const handleGoogleLogin = () => {
    // Simply redirect to the backend OAuth endpoint
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  return (
    <button onClick={handleGoogleLogin}>
      Sign in with Google
    </button>
  );
}
```

### Handling the Callback

The Google callback redirects to your `GOOGLE_REDIRECT_URI`. If this points to your **backend**, the backend handles everything and returns JSON with the access token. Your frontend should:

1. If the callback URL is your **frontend** (e.g., `http://localhost:3000/api/auth/callback/google`):
   - Your frontend page at that route should extract the `code` and `state` query params
   - Forward them to your backend: `GET /api/auth/google/callback?code=xxx&state=yyy`
   - Store the returned `access_token` and redirect to the dashboard

2. If the callback URL is your **backend** directly (e.g., `http://localhost:8080/api/auth/google/callback`):
   - The backend handles everything and can redirect to the frontend with the token as a query param

### Example Callback Handler (Frontend → Backend Proxy)

```tsx
// pages/api/auth/callback/google.tsx (or equivalent)
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function GoogleCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (code && state) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google/callback?code=${code}&state=${state}`, {
        credentials: 'include', // Important: sends cookies
      })
        .then(res => res.json())
        .then(data => {
          // Store access token
          localStorage.setItem('access_token', data.access_token);
          // Redirect to dashboard
          router.push('/dashboard');
        })
        .catch(err => {
          console.error('OAuth callback failed:', err);
          router.push('/login?error=oauth_failed');
        });
    }
  }, [searchParams, router]);

  return <div>Signing you in...</div>;
}
```

---

## Files Modified / Created

### New Files

| File | Purpose |
|------|---------|
| `handler/google_oauth/controller.go` | OAuth controller with login redirect + callback handler |
| `handler/google_oauth/route.go` | Route registration for `/auth/google` and `/auth/google/callback` |
| `handler/google_oauth/module.go` | Uber fx dependency injection module |
| `database/migrations/20261029090000_add_auth_provider_to_users.sql` | Migration to add `auth_provider` column |

### Modified Files

| File | Change |
|------|--------|
| `packages/models/user.go` | Added `AuthProvider` field |
| `packages/common/domain_error/auth.go` | Added Google OAuth error types |
| `repository/user.go` | Added `FindOrCreateGoogleUser` method |
| `service/user/service.go` | Added `FindOrCreateGoogleUser` method |
| `handler/module.go` | Registered `google_oauth.Module` |
| `database/schema.sql` | Updated users table with `auth_provider` column |
| `.env.example` | Added Google OAuth env variables |

---

## Testing

### Manual Testing Steps

1. Start the backend server
2. Navigate to `http://localhost:8080/api/auth/google` in your browser
3. You should be redirected to Google's consent screen
4. After authorizing, you'll be redirected to the callback URL
5. The response should contain your user data and JWT access token
6. Check the database — your user should exist with `auth_provider = 'google'`

### cURL Test

```bash
# Step 1: Get the Google OAuth URL
curl -v http://localhost:8080/api/auth/google
# Look for the Location header in the 302 response

# Step 2: After authorizing in browser, test the callback
curl -v "http://localhost:8080/api/auth/google/callback?code=AUTH_CODE_FROM_GOOGLE&state=STATE_TOKEN"
```
