import { z } from "zod"

// Common validation patterns
export const VALIDATION_PATTERNS = {
	// Bangladesh phone number: 01[1-9] + 8 digits
	PHONE: /^01[1-9]\d{8}$/,
	// OTP: exactly 6 digits
	OTP: /^\d{6}$/,
	// Name: letters, spaces, hyphens, apostrophes, 1-100 chars
	NAME: /^[a-zA-Z\u00C0-\u017F\s\-']{1,100}$/,
} as const

// Validation schemas for authentication and common inputs
export const ValidationSchemas = {
	phone: z
		.string()
		.regex(VALIDATION_PATTERNS.PHONE, "Invalid Bangladesh phone number format")
		.transform((val) => val.trim()),

	otp: z
		.string()
		.regex(VALIDATION_PATTERNS.OTP, "OTP must be exactly 6 digits")
		.transform((val) => val.trim()),

	name: z
		.string()
		.regex(VALIDATION_PATTERNS.NAME, "Name contains invalid characters")
		.min(1, "Name is required")
		.max(100, "Name too long")
		.transform((val) => val.trim()),

	gender: z.enum(["male", "female"]),

	birthYear: z
		.number()
		.int("Birth year must be a whole number")
		.min(1900, "Birth year too far in the past")
		.max(new Date().getFullYear() - 13, "Must be at least 13 years old")
		.refine((year) => year <= new Date().getFullYear(), "Birth year cannot be in the future"),

	deviceInfo: z.object({
		os: z.enum(["ios", "android", "windows", "macos", "web"]),
		osVersion: z.string(),
		model: z.string(),
		brand: z.string(),
		deviceYearClass: z.number().nullable(), // Optional due to possible null
		appVersion: z.string(),
		buildNumber: z.string(),
	}),

	refreshToken: z
		.string()
		.length(24, "Invalid refresh token length")
		.regex(/^[0-9a-z]{24}$/, "Invalid refresh token format")
		.transform((val) => val.trim()),

	otpRequestPurpose: z.enum(["login", "signup"]),
}

// OTP Request Validation Schema
export const otpRequestSchema = z.object({
	phone: ValidationSchemas.phone,
	purpose: ValidationSchemas.otpRequestPurpose,
})

// Signup Validation Schema
export const signupSchema = z.object({
	phone: ValidationSchemas.phone,
	code: ValidationSchemas.otp,
	name: ValidationSchemas.name,
	gender: ValidationSchemas.gender,
	birthYear: ValidationSchemas.birthYear,
	deviceInfo: ValidationSchemas.deviceInfo.optional(), // optional for flexibility (although required by the database)
})

// Login Validation Schema
export const loginSchema = z.object({
	phone: ValidationSchemas.phone,
	code: ValidationSchemas.otp,
	deviceInfo: ValidationSchemas.deviceInfo.optional(), // optional for flexibility (although required by the database)
})

// Refresh Tokens Validation Schema
export const refreshTokensSchema = z.object({
	refreshToken: ValidationSchemas.refreshToken,
})

// Logout Validation Schema
export const logoutSchema = z.object({
	refreshToken: ValidationSchemas.refreshToken,
})

// Export types for use in other files
export type OtpRequest = z.infer<typeof otpRequestSchema>
export type SignupRequest = z.infer<typeof signupSchema>
export type LoginRequest = z.infer<typeof loginSchema>
export type RefreshTokensRequest = z.infer<typeof refreshTokensSchema>
export type LogoutRequest = z.infer<typeof logoutSchema>

export type ValidationSchemas = typeof ValidationSchemas
export type DeviceInfo = z.infer<typeof ValidationSchemas.deviceInfo>
