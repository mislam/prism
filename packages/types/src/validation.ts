import { z } from "zod"

// Validation schemas for authentication and common inputs
export const ValidationSchemas = {
	phone: z
		.string()
		.regex(/^01[1-9]\d{8}$/, "Invalid phone number format")
		.transform((val) => val.trim()),

	otp: z
		.string()
		.regex(/^\d{6}$/, "OTP must be 6 digits long")
		.transform((val) => val.trim()),

	userName: z
		.string()
		.min(1, "Name is required")
		.max(50, "Name is too long")
		.regex(/^[a-zA-Z\s]+$/, "Name contains invalid characters")
		.transform((val) => val.trim()),

	gender: z.enum(["male", "female"]),

	birthYear: z
		.number()
		.int("Birth year must be a whole number")
		.min(1900, "Birth year too far in the past")
		.refine((year) => year <= new Date().getFullYear() - 13, "Must be at least 13 years old"),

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
	name: ValidationSchemas.userName,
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

// Helper functions for validation
export const isValid = (schemaKey: keyof typeof ValidationSchemas, value: unknown) => {
	return ValidationSchemas[schemaKey].safeParse(value).success
}

export const validationError = (schemaKey: keyof typeof ValidationSchemas, value: unknown) => {
	const result = ValidationSchemas[schemaKey].safeParse(value)
	return result.success ? "" : result.error.issues[0]?.message || "Invalid input"
}

export type ValidationSchemas = typeof ValidationSchemas
export type DeviceInfo = z.infer<typeof ValidationSchemas.deviceInfo>
