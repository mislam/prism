# Authentication Package Guide

## Overview

The `@myapp/auth/expo` package provides a comprehensive OTP-based authentication system for Expo/React Native applications. It fully integrates with the [myapp Hono API](../../../apps/api) and provides secure, user-friendly authentication with automatic token refresh and robust error handling.

## Installation

```bash
# Add to your app's package.json
pnpm add @myapp/auth/expo

# Or if using npm
npm install @myapp/auth/expo
```

## Quick Start

```typescript
import {
	useAuthStore,
	sendOtp,
	signInWithPhone,
	signUpWithPhone,
	logOut,
	api,
} from "@myapp/auth/expo"

// Use the auth store
const { isAuthenticated, isLoading, error } = useAuthStore()

// Send OTP
const { userExists } = await sendOtp({
	phone: "9876543210",
	purpose: "login",
})

// Login
await signInWithPhone({ phone: "9876543210", code: "123456" })

// Signup
await signUpWithPhone({
	phone: "9876543210",
	code: "123456",
	name: "John Doe",
	gender: "male",
	birthYear: 1990,
})

// Logout
await logOut()

// Make API calls
const response = await api.get("~/user/profile")
```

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
    App->>API: POST /auth/phone/otp (purpose: login)
    API->>App: { userExists: true/false }

    alt User exists
        App->>User: Navigate to OTP screen
        User->>App: Enter OTP
        App->>API: POST /auth/phone/login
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
    App->>API: POST /auth/phone/otp (purpose: signup)
    API->>App: { userExists: false }
    App->>User: Collect profile data (name, gender, birth year)
    App->>User: Navigate to OTP screen
    User->>App: Enter OTP
    App->>API: POST /auth/phone/signup
    API->>App: { accessToken, refreshToken }
    App->>Store: Store tokens, set authenticated
    App->>User: Navigate to main app
```

### 2. Token Management

**Automatic Token Refresh:**

The package implements a sophisticated token refresh system. For detailed implementation, see the [API Integration Guide](api.md#token-refresh-strategy).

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

The package automatically collects and sends device information for security tracking:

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

## Package Structure

```
@myapp/auth/expo/
├── src/
│   ├── index.ts    # Main exports
│   ├── api.ts      # Axios client + token management
│   ├── service.ts  # Auth service functions
│   ├── store.ts    # Zustand store
│   ├── types.ts    # TypeScript type definitions
│   └── util.ts     # Error handling utilities
├── docs/
│   ├── auth.md     # This file
│   └── api.md      # API client documentation
└── package.json
```

## Route Protection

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

The package includes development tools for debugging authentication:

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

The package fully complies with the [myapp Hono API authentication system](../../../apps/api/docs/auth.md):

- **Shared Types**: Uses `@myapp/types` package for type safety
- **Consistent Error Handling**: Matches backend error response format
- **Device Information**: Sends comprehensive device data
- **Token Management**: Implements same token refresh strategy
- **OTP Flow**: Follows backend OTP validation and rate limiting

## Environment Configuration

The package requires the following environment variable:

```typescript
// .env
EXPO_PUBLIC_API_URL=https://api.myapp.com
```

For development, you can use:

```typescript
EXPO_PUBLIC_API_URL=https://api.myapp.dev
```

### OAuth Provider Setup

If you're using Google or Apple Sign-In, you'll need to configure OAuth clients:

- **Google Sign-In**: See [OAuth Setup Guide](./oauth.md) for detailed instructions
- **Apple Sign-In**: See [OAuth Setup Guide](./oauth.md) for detailed instructions

Required environment variables:

- `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (for iOS)
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (for Android)

## Dependencies

The package depends on:

- `@myapp/types` - Shared type definitions
- `@myapp/utils/expo` - Expo utilities
- `axios` - HTTP client
- `jwt-decode` - JWT token decoding
- `zustand` - State management
- `expo-secure-store` - Secure storage

## TypeScript Support

The package is fully typed and exports all necessary types:

```typescript
import type { AuthStore, AuthState, UIState } from "@myapp/auth/expo"
```
