# Error Handling Guide

## Overview

This guide provides comprehensive error handling patterns for Expo/React Native applications using the Lalbag packages. The system provides consistent error responses, user-friendly error messages, and robust error recovery mechanisms that integrate seamlessly with the [Lalbag Hono API error handling](../../../apps/api/docs/error.md).

## Error Response Format

All error responses follow a consistent structure that matches the backend API:

```typescript
{
  "error": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE",
  "details": [] // Optional structured details for validation errors
}
```

## Error Categories

### 1. Authentication Errors (401)

| Code                    | Description              | App Behavior                 |
| ----------------------- | ------------------------ | ---------------------------- |
| `MISSING_TOKEN`         | Access token required    | Redirect to login            |
| `INVALID_TOKEN`         | Invalid access token     | Redirect to login            |
| `EXPIRED_TOKEN`         | Access token expired     | Automatic refresh and retry  |
| `INVALID_REFRESH_TOKEN` | Invalid refresh token    | Logout and redirect to login |
| `OTP_INVALID`           | Invalid OTP code         | Show error message           |
| `EXPIRED_OTP`           | OTP has expired          | Show error message           |
| `OTP_MAX_ATTEMPTS`      | Too many failed attempts | Show error message           |

### 2. Rate Limiting Errors (429)

| Code               | Description           | App Behavior                 |
| ------------------ | --------------------- | ---------------------------- |
| `RATE_LIMITED`     | Too many requests     | Show error with retry option |
| `OTP_RATE_LIMITED` | Too many OTP requests | Show countdown timer         |

### 3. User Management Errors (404/409)

| Code                 | Description             | App Behavior            |
| -------------------- | ----------------------- | ----------------------- |
| `USER_NOT_FOUND`     | User not found          | Navigate to signup flow |
| `USER_EXISTS`        | User already exists     | Navigate to login flow  |
| `PROFILE_INCOMPLETE` | User profile incomplete | Show error message      |

### 4. Network Errors

| Code            | Description          | App Behavior               |
| --------------- | -------------------- | -------------------------- |
| `NETWORK_ERROR` | Network connectivity | Show offline message       |
| `TIMEOUT_ERROR` | Request timeout      | Show retry option          |
| `UNKNOWN_ERROR` | Unexpected error     | Show generic error message |

## Implementation Details

### Error Handling Utilities

The `@lalbag/auth/expo` package provides centralized error handling through the `setErrorState` utility:

```typescript
import { setErrorState } from "@lalbag/auth/expo"

// Error handling in auth operations
try {
	await logIn({ phone, code })
} catch (error) {
	throw setErrorState(error)
}
```

### API Error Handling

For detailed API error handling implementation, see the [API Integration Guide](../../auth/expo/docs/api.md#response-interceptors).

**Key Features:**

- **Network Error Detection**: Handles connectivity and timeout issues
- **401 Error Handling**: Automatic token refresh and retry
- **Structured Error Responses**: Consistent error format across the app
- **Graceful Degradation**: Proper fallback mechanisms

### Logging System

The `@lalbag/utils/expo` package provides a structured logging system with automatic error formatting:

```typescript
import { logger } from "@lalbag/utils/expo"

class Logger {
	debug(message: string, details?: Record<string, any>) {
		if (__DEV__) {
			console.debug(message, formatDetails(details))
		}
	}

	warn(message: string, details?: Record<string, any>) {
		if (__DEV__) {
			console.warn(` ${message}`, formatDetails(details))
		}
	}

	error(message: string, details?: Record<string, any>) {
		console.error(message, formatDetails(details))
		// Error logging for debugging
	}
}
```

## Error Handling Patterns

### 1. Authentication Flow Errors

**OTP Validation Errors:**

```typescript
import { logIn } from "@lalbag/auth/expo"

try {
	await logIn({ phone, code })
	router.replace("/")
} catch {
	// Error is already handled in the store
	// UI will display error message automatically
}
```

**Token Refresh Errors:**

```typescript
import { refreshTokens, logOut } from "@lalbag/auth/expo"

try {
	await refreshTokens()
	// Continue with original request
} catch (error) {
	// Automatic logout on refresh failure
	setTimeout(logOut, 1)
}
```

### 2. Network Error Recovery

**Automatic Retry Logic:**

- Token refresh automatically retries failed requests
- Network errors show retry options to users
- Timeout errors provide clear feedback

**Offline Handling:**

- Clear offline indicators
- Graceful degradation of features
- Automatic retry when connection restored

### 3. User Input Validation

**Client-Side Validation:**

```typescript
// Phone number validation
const phoneRegex = /^01[3-9]\d{8}$/
if (!phoneRegex.test(phone.trim())) {
	Alert.alert("Error", "Please enter a valid Bangladesh phone number")
	return
}
```

**Server-Side Error Display:**

```typescript
{error && (
	<View className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
		<Text className="text-sm text-red-600">{error}</Text>
	</View>
)}
```

## Error Recovery Strategies

### 1. Automatic Recovery

**Token Refresh:**

- Proactive refresh before token expiration
- Automatic retry of failed requests after refresh
- Seamless user experience

**Network Recovery:**

- Automatic retry on network restoration
- Background sync when possible
- Clear status indicators

### 2. User-Initiated Recovery

**Manual Retry:**

- Retry buttons for failed operations
- Clear error messages with actionable steps
- Progressive disclosure of error details

**Alternative Flows:**

- Fallback to offline mode when possible
- Alternative authentication methods
- Clear navigation paths for error recovery

## Best Practices

### 1. Error Message Design

**User-Friendly Messages:**

- Clear, actionable error descriptions
- Avoid technical jargon
- Provide specific next steps

**Consistent Terminology:**

- Use same terms across all error messages
- Match backend error terminology
- Maintain consistent error message format

### 2. Error Logging

**Development Logging:**

- Log all errors in development mode
- Include context and stack traces
- Use structured logging format

**Production Logging:**

- Log security-relevant errors
- Avoid logging sensitive information
- Monitor error patterns

### 3. Error Prevention

**Input Validation:**

- Validate all user inputs
- Provide real-time feedback
- Prevent invalid data submission

**Network Handling:**

- Implement proper timeout handling
- Use exponential backoff for retries
- Handle offline scenarios gracefully

### 4. Security Considerations

**Error Information Disclosure:**

- Don't expose internal implementation details
- Sanitize error messages for production
- Log security issues appropriately

**Authentication Errors:**

- Don't reveal user existence in error messages
- Handle rate limiting gracefully
- Implement proper logout on security errors

## Integration with Backend

The error handling system fully integrates with the [Lalbag Hono API error handling](../../../apps/api/docs/error.md):

- **Consistent Error Format**: Matches backend error response structure
- **Shared Error Codes**: Uses same error codes as backend
- **Coordinated Error Handling**: Handles backend errors appropriately
- **Unified Error Experience**: Provides consistent error experience across platforms

## Package Integration

This error handling guide works with the following Lalbag packages:

- **`@lalbag/auth/expo`**: Authentication error handling and token management
- **`@lalbag/utils/expo`**: Logging utilities and error formatting
- **`@lalbag/types`**: Shared error response types
- **`@lalbag/ui/expo`**: Error display components
