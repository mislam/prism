# Authentication Guide

## Authentication System

The Lalbag API implements a mobile-first authentication strategy using access tokens and refresh tokens.

### Authentication Lifecycle

#### 1. Initial Authentication (OTP Flow)

**Login Flow:**

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    participant SMS

    Client->>API: POST /auth/otp (purpose: login)
    Note over API: Rate limit check (1m cooldown)
    API->>DB: Check recent OTPs
    API->>DB: Check if user exists (auth + user)

    alt User exists
        API->>DB: Store new OTP
        API--)SMS: Send OTP (deferred via waitUntil)
        API->>Client: 200 OK (userExists: true)
    else User doesn't exist
        API->>Client: 200 OK (userExists: false)
    end
```

---

**Signup Flow:**

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB
    participant SMS

    Client->>API: POST /auth/otp (purpose: signup)
    Note over API: Rate limit check (1m cooldown)
    API->>DB: Check recent OTPs
    API->>DB: Check if user exists (auth + user)

    alt User doesn't exist
        API->>DB: Store new OTP
        API--)SMS: Send OTP (deferred via waitUntil)
        API->>Client: 200 OK
    else User already exists
        API->>Client: 409 Conflict
    end
```

    Client->>API: POST /auth/signup or /auth/login
    Note over API: Validate OTP (max 3 attempts)
    API->>DB: Check OTP
    API->>DB: Ensure Auth record (create if missing)
    API->>Client: Access Token + Refresh Token

````

#### 2. Access Token Validation (Middleware Flow)

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB

    Client->>API: GET /products (Authorization: Bearer <access_token>)
    Note over API: Verify JWT signature & expiry
    API->>DB: Check user exists
    Note over API: Set user context
    API->>Client: 200 OK with data
````

#### 3. Token Refresh Flow

```mermaid
sequenceDiagram
    participant App
    participant API
    participant DB

    Note over App: Access token expires (30m)
    App->>API: POST /auth/token/refresh
    Note over API: Validate refresh token
    API->>DB: Update token
    API->>App: New Access Token + Refresh Token
    Note over App: Continue with new tokens
```

#### 4. Logout Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB

    Client->>API: POST /auth/logout
    Note over API: Authorization: Bearer <access_token>
    Note over API: Body: { refreshToken }
    API->>DB: Verify token ownership
    API->>DB: Revoke refresh token
    API->>Client: 200 OK
```

## Code Organization

- **Business logic handlers** live in `src/handlers` (e.g., `users`, `products`, `orders`, etc.)
- **Cross-cutting/auth-only logic** lives in `src/modules/auth` (handlers, middleware, config, types)
- **Shared middlewares** in `src/middlewares`, **shared utilities** in `src/utils`, **external adapters** in `src/adapters`
- This separation keeps business routes independent from authentication internals and avoids tight coupling

### API Reference

#### OTP Request

`POST` `/auth/otp`

```json
// Request
{
	"phone": "01712345678",
	"purpose": "login" // or "signup"
}

// Response for signup purpose (user doesn't exist)
{
	"ok": true,
	"data": {
		"message": "OTP sent"
	}
}

// Response for signup purpose (user already exists)
{
	"ok": false,
	"error": "User already exists. Please login instead.",
	"code": "CONFLICT"
}

// Response for login purpose (user exists)
{
	"ok": true,
	"data": {
		"message": "OTP sent",
		"userExists": true
	}
}

// Response for login purpose (user doesn't exist)
{
	"ok": true,
	"data": {
		"message": "User not found",
		"userExists": false
	}
}
```

#### Signup

`POST` `/auth/signup`

```json
// Request
{
	"phone": "01712345678",
	"code": "123456",
	"name": "John Doe",
	"gender": "male",
	"birthYear": 1990,
	"deviceInfo": "iPhone 15 Pro"
}

// Response
{
	"ok": true,
	"data": {
		"accessToken": "eyJ...",
		"refreshToken": "tz4a98xxat96iws9zmbrgj3a"
	}
}
```

#### Login

`POST` `/auth/login`

```json
// Request
{
	"phone": "01712345678",
	"code": "123456",
	"deviceInfo": "iPhone 15 Pro"
}

// Response
{
	"ok": true,
	"data": {
		"accessToken": "eyJ...",
		"refreshToken": "tz4a98xxat96iws9zmbrgj3a"
	}
}
```

#### Token Refresh

`POST` `/auth/token/refresh`

```json
// Request
{
	"refreshToken": "tz4a98xxat96iws9zmbrgj3a"
}

// Response
{
	"ok": true,
	"data": {
		"accessToken": "eyJ...",
		"refreshToken": "tz4a98xxat96iws9zmbrgj3a"
	}
}
```

#### Logout

`POST` `/auth/logout` _(Requires Authorization: Bearer token)_

```json
// Request
{
	"refreshToken": "tz4a98xxat96iws9zmbrgj3a"
}

// Response
{
	"ok": true,
	"data": {
		"message": "Logged out"
	}
}
```

### Security Features

#### Token Security

- **Access tokens**: Short-lived (30 minutes) JWT tokens with HS256 algorithm for API access
- **Refresh tokens**: Long-lived (30 days) cryptographically secure 24-character base36 strings using 128-bit entropy
- **Token rotation**: Refresh tokens are rotated on each use to prevent replay attacks
- **Cooldown protection**: Prevents rapid token rotation abuse (5-minute cooldown)

#### OTP Security

- **Rate limiting**: 1-minute cooldown between OTP requests
- **Attempt limiting**: Maximum 3 failed attempts per OTP
- **Automatic cleanup**: Expired or exhausted OTPs are automatically deleted
- **Secure generation**: Uses Web Crypto API for cryptographically secure OTP generation
- **SMS integration**: Real HTTP calls to BulkSMSBD API with proper error handling
- **Development mode**: OTPs logged to console instead of sending SMS in development
- **Purpose-based logic**:
  - **Signup**: Checks if user exists first, returns error if user already exists, otherwise sends OTP
  - **Login**: Checks if user exists first, only sends OTP if user exists

#### Database Security

- **Token revocation**: Tokens can be marked as revoked for immediate invalidation
- **Cascade deletion**: User deletion automatically cleans up all associated tokens
- **Activity tracking**: Last used timestamps for security monitoring

### Implementation Details

#### Token Generation

- **Access tokens**: JWT with HS256 algorithm, 30-minute expiry
- **Refresh tokens**: Cryptographically secure 24-character base36 strings using 128-bit entropy

#### Database Schema

- **auth table**: Core authentication data (phone numbers)
- **users table**: User profile data (name, gender, birth year, email)
- **tokens table**: Refresh token storage with device info and activity tracking
- **otps table**: Temporary OTP storage with rate limiting

#### Error Handling

- **Graceful degradation**: Expired tokens return 401 without logging (normal behavior)
- **Security logging**: Only actual security issues are logged
- **Background cleanup**: Database operations use `waitUntil` for performance

### Middleware Authentication Flow

The `requireAuth` middleware is applied to all protected routes and performs the following validation:

1. **Extract Bearer Token**: Checks for `Authorization: Bearer <token>` header
2. **JWT Verification**: Verifies token signature and checks expiry using `hono/jwt`
3. **User Validation**: Ensures the user still exists in the database
4. **Context Setting**: Sets `c.set("user", { id: userId })` for route handlers
5. **Error Handling**: Returns appropriate error responses for invalid/expired tokens

#### Example Protected Route

```typescript
// Route handler with authentication
const createProduct = async (c: Context) => {
	const userId = c.get("user").id // From requireAuth middleware
	// ... business logic
}

// Register with middleware
app.post("/products", requireAuth, createProduct)
```

### Mobile Client Integration

#### Token Storage

- Store both access token and refresh token securely
- Access token for API requests
- Refresh token for token renewal

#### Token Refresh Strategy

- Monitor access token expiry
- Use refresh token to get new tokens before expiry
- Handle refresh failures gracefully (redirect to login)

#### Logout Implementation

- Send refresh token to logout endpoint
- Clear local token storage
- Handle 401 responses by redirecting to login
