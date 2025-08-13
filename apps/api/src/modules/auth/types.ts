// Authentication-related type definitions

// Typed access token payload used across the auth module
export interface AccessTokenPayload {
	sub: string
	exp: number
	iat?: number
}

// User context types
export interface UserContext {
	id: string
}

// Token response type for mobile clients
export interface TokenResponse {
	accessToken: string
	refreshToken: string
}

// Extend Hono's Context type to include user-specific context variables
// This makes c.get("user") return proper types with full type safety
// Note: validated is handled by Handler<T> generic in validator.ts
declare module "hono" {
	interface ContextVariableMap {
		user: UserContext
	}
}
