# Authentication Guide

## Overview

The Lalbag Seller Mobile App implements a comprehensive OTP-based authentication system that fully integrates with the [Lalbag Hono API](../api). The system provides secure, user-friendly authentication with automatic token refresh and robust error handling.

## Authentication Flow

### 1. Initial Authentication (OTP Flow)

**Login Flow:**

```mermaid
sequenceDiagram
    participant User
    participant App
    participant API
    participant Store

    User->>App: Enter phone number
    App->>API: POST /auth/otp (purpose: login)
    API->>App: { userExists: true/false }

    alt User exists
        App->>User: Navigate to OTP screen
        User->>App: Enter OTP
        App->>API: POST /auth/login
        API->>App: { accessToken, refreshToken }
        App->>Store: Store tokens, set authenticated
        App->>User: Navigate to main app
    else User doesn't exist
        App->>User: Navigate to signup flow
    end
```

**Signup Flow:**

```mermaid
sequenceDiagram
    participant User
    participant App
    participant API
    participant Store

    User->>App: Enter phone number
    App->>API: POST /auth/otp (purpose: signup)
    API->>App: { userExists: false }
    App->>User: Collect profile data (name, gender, birth year)
    App->>User: Navigate to OTP screen
    User->>App: Enter OTP
    App->>API: POST /auth/signup
    API->>App: { accessToken, refreshToken }
    App->>Store: Store tokens, set authenticated
    App->>User: Navigate to main app
```

### 2. Token Management

**Automatic Token Refresh:**

The app implements a sophisticated token refresh system. For detailed implementation, see the [API Integration Guide](api.md#token-refresh-strategy).

**Key Features:**

- **Proactive Refresh**: Tokens refreshed before expiration
- **Reactive Refresh**: Automatic retry on 401 errors
- **Secure Storage**: Tokens stored in device secure storage
- **Automatic Logout**: Invalid tokens trigger immediate logout

## Implementation Details

### State Management (Zustand)

The authentication state is managed using Zustand with secure storage persistence:

```typescript
// Core authentication state (persists)
interface AuthState {
	accessToken: string | null
	refreshToken: string | null
	isAuthenticated: boolean
	isAuthLoading: boolean // Loading auth state from secure storage
}

// UI state (doesn't persist)
interface UIState {
	phone: string | null
	otpSent: boolean
	isLoading: boolean
	error: string | null
}
```

**Key Features:**

- **Secure Storage**: Tokens stored using `expo-secure-store`
- **Partial Persistence**: Only core auth state persists, UI state resets
- **Loading States**: Separate loading states for auth initialization and UI operations
- **Error Handling**: Centralized error state management

### API Integration

**Request Interceptors:**

- Automatically injects `Authorization: Bearer <token>` headers
- Proactive token refresh before requests
- Route protection using `~` prefix for private endpoints

**Response Interceptors:**

- Automatic token refresh on 401 responses
- Logout on invalid/expired refresh tokens
- Structured error handling with consistent error responses

### Device Information

The app automatically collects and sends device information for security tracking:

```typescript
{
  os: "ios" | "android",
  osVersion: string,
  model: string,
  brand: string,
  deviceYearClass: number | null,
  appVersion: string,
  buildNumber: string
}
```

## Code Organization

### Authentication Module (`src/modules/auth/`)

- **`service.ts`** - API calls for authentication operations
- **`store.ts`** - Zustand store with secure storage persistence
- **`types.ts`** - TypeScript type definitions
- **`util.ts`** - Error handling utilities

### Route Protection

**Expo Router Integration:**

```typescript
// Root layout with route protection
<Stack screenOptions={{ headerShown: false }}>
  {/* Auth routes - only accessible when NOT authenticated */}
  <Stack.Protected guard={!isAuthenticated}>
    <Stack.Screen name="(auth)" />
  </Stack.Protected>

  {/* App routes - only accessible when authenticated */}
  <Stack.Protected guard={isAuthenticated}>
    <Stack.Screen name="(tabs)" />
  </Stack.Protected>
</Stack>
```

## Security Features

### Token Security

- **Access Tokens**: Short-lived JWT tokens (30 minutes)
- **Refresh Tokens**: Long-lived secure tokens (30 days)
- **Automatic Rotation**: Tokens refreshed on successful refresh
- **Secure Storage**: Tokens stored in device secure storage

### OTP Security

- **Rate Limiting**: 1-minute cooldown between OTP requests
- **Attempt Limiting**: Maximum 3 failed attempts per OTP
- **Purpose Validation**: Different logic for login vs signup
- **Automatic Cleanup**: Expired OTPs automatically removed

### Device Tracking

- **Comprehensive Device Info**: OS, model, version tracking
- **Security Monitoring**: Device information for suspicious activity detection
- **User Experience**: Personalized experience based on device capabilities

## Error Handling

### Authentication Errors

- **401 EXPIRED_TOKEN**: Automatic refresh and retry
- **401 INVALID_TOKEN**: Redirect to login
- **401 INVALID_REFRESH_TOKEN**: Logout and redirect to login
- **422 VALIDATION_ERROR**: Display validation details to user

### Network Errors

- **Network Connectivity**: Graceful handling of network failures
- **Timeout Handling**: 5-second timeout with retry logic
- **Offline Support**: Clear error messages for offline scenarios

## Development Features

### Dev Menu Integration

The app includes development tools for debugging authentication:

- **Get Device Info**: Log current device information
- **Log Auth Store**: Display current authentication state
- **Clear Auth Storage**: Reset authentication state

### Logging

- **Structured Logging**: Consistent log format across the app
- **Error Tracking**: Automatic error formatting and logging
- **Development Mode**: Enhanced logging in development builds

## Best Practices

### Token Management

1. **Never store tokens in plain text**
2. **Use secure storage for persistence**
3. **Implement proper token refresh**
4. **Handle refresh failures gracefully**

### Error Handling

1. **Provide user-friendly error messages**
2. **Log security issues appropriately**
3. **Implement graceful degradation**
4. **Handle network failures gracefully**

### Security

1. **Validate all inputs**
2. **Use HTTPS for all API calls**
3. **Implement proper logout**
4. **Monitor for suspicious activity**

## Integration with Backend

The mobile app fully complies with the [Lalbag Hono API authentication system](../api/docs/auth.md):

- **Shared Types**: Uses `@lalbag/types` package for type safety
- **Consistent Error Handling**: Matches backend error response format
- **Device Information**: Sends comprehensive device data
- **Token Management**: Implements same token refresh strategy
- **OTP Flow**: Follows backend OTP validation and rate limiting
