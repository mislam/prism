// Authentication-related type definitions

// JWT payload structure for access tokens
export interface JWTPayload {
	sub: string
	iat: number
	exp: number
}

// User context types
interface UserContext {
	id: string
}

// Token response type for mobile clients
export interface TokenResponse {
	accessToken: string
	refreshToken: string
}

// OTP verification result types
export type OTPErrorCode = "OTP_NOT_FOUND" | "OTP_EXPIRED" | "TOO_MANY_OTP_ATTEMPTS" | "INVALID_OTP"

export interface OTPVerificationSuccess {
	success: true
}

export interface OTPVerificationFailure {
	success: false
	errorCode: OTPErrorCode
	error: string
}

export type OTPVerificationResult = OTPVerificationSuccess | OTPVerificationFailure

// Extend Hono's Context type to include user-specific context variables
// This makes c.get("user") return proper types with full type safety
// Note: validated is handled by Handler<T> generic in validator.ts
declare module "hono" {
	interface ContextVariableMap {
		user: UserContext
	}
}
