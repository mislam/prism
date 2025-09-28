// API response interfaces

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
	userExists: boolean
}

export interface TokenResponse {
	accessToken: string
	refreshToken: string
	isSeller: boolean
}
