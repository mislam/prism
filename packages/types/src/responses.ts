// API response interfaces

export interface SuccessResponse<T = unknown> {
	data: T
	message?: string
	meta?: Record<string, unknown>
}

export interface ErrorResponse {
	error: string
	code: string
	details?: unknown
}

export const UNKNOWN_ERROR: ErrorResponse = {
	error: "An unexpected error occurred.",
	code: "UNKNOWN_ERROR",
}

export interface OtpResponse {
	message: string
	userExists: boolean
}

export interface TokenResponse {
	accessToken: string
	refreshToken: string
}
