import { z } from "zod"

// Validation schemas for authentication and common inputs
const ValidationSchemas = {
	phone: z
		.string()
		.nonempty("Phone number is required")
		.regex(/^01[1-9]\d{8}$/, "Invalid phone number")
		.transform((val) => val.trim()),

	otp: z
		.string()
		.regex(/^\d{6}$/, "OTP must be 6 digits long")
		.transform((val) => val.trim()),

	userName: z
		.string()
		.nonempty("Name is required")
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

	// Shop validation schemas
	shopName: z
		.string()
		.nonempty("Shop name is required")
		.max(100, "Shop name is too long")
		.transform((val) => val.trim()),

	shopDescription: z
		.string()
		.max(500, "Description is too long")
		.optional()
		.transform((val) => val?.trim() || ""),

	district: z
		.string()
		.nonempty("District is required")
		.max(50, "District name is too long")
		.transform((val) => val.trim()),

	thana: z
		.string()
		.nonempty("Thana is required")
		.max(50, "Thana name is too long")
		.transform((val) => val.trim()),

	address: z
		.string()
		.nonempty("Address is required")
		.max(200, "Address is too long")
		.transform((val) => val.trim()),

	shopPhone: z
		.string()
		.nonempty("Contact phone is required")
		.regex(/^01[1-9]\d{8}$/, "Invalid phone number format")
		.transform((val) => val.trim()),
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

// Shop Validation Schema (for creation and updates)
export const shopSchema = z.object({
	name: ValidationSchemas.shopName,
	description: ValidationSchemas.shopDescription,
	district: ValidationSchemas.district,
	thana: ValidationSchemas.thana,
	address: ValidationSchemas.address,
	phone: ValidationSchemas.shopPhone,
})

// Export types for use in other files
export type DeviceInfo = z.infer<typeof ValidationSchemas.deviceInfo>
export type OtpRequest = z.infer<typeof otpRequestSchema>
export type SignupRequest = z.infer<typeof signupSchema>
export type LoginRequest = z.infer<typeof loginSchema>
export type RefreshTokensRequest = z.infer<typeof refreshTokensSchema>
export type LogoutRequest = z.infer<typeof logoutSchema>
export type ShopRequest = z.infer<typeof shopSchema>
