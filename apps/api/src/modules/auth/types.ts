// Authentication-related type definitions

// JWT payload structure for access tokens
export interface JWTPayload {
	sub: string
	iat: number
	exp: number
}

// OTP verification error codes
type OtpErrorCode = "OTP_NOT_FOUND" | "OTP_EXPIRED" | "OTP_MAX_ATTEMPTS" | "OTP_INVALID"

interface OtpVerificationSuccess {
	success: true
}

interface OtpVerificationFailure {
	success: false
	errorCode: OtpErrorCode
	error: string
}

// OTP verification result type
export type OtpVerificationResult = OtpVerificationSuccess | OtpVerificationFailure

// User context types
interface UserContext {
	id: string
}

// Extend Hono's Context type to include user-specific context variables
// This makes c.get("user") return proper types with full type safety
// Note: validated is handled by Handler<T> generic in validator.ts
declare module "hono" {
	interface ContextVariableMap {
		user: UserContext
	}
}
