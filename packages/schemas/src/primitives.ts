import { z } from "zod"

// Common validation schemas that can be reused across different domains

export const phone = z
	.string()
	.nonempty("Phone number is required")
	.regex(/^01[1-9]\d{8}$/, "Invalid phone number")
	.transform((val) => val.trim())

export const otp = z
	.string()
	.nonempty("OTP is required")
	.regex(/^\d{6}$/, "OTP must be 6 digits")
	.transform((val) => val.trim())

export const userName = z
	.string()
	.nonempty("Name is required")
	.min(2, "Name is too short")
	.max(50, "Name is too long (max 50 characters)")
	.regex(/^[\p{L}\p{M}\s]+$/u, "Name contains invalid characters")
	.transform((val) => val.trim())
	.refine(
		(val) => val.split(/\s+/).length >= 2,
		`Please enter your full name with at least two words.\nExample: "Fahim Ahmed" or "ফাহিম আহমেদ"`,
	)

export const gender = z.enum(["male", "female"], "Gender is required")

export const birthYear = z
	.number("Birth year is required")
	.int("Birth year must be a whole number")
	.min(1900, "Birth year too far in the past")
	.refine((year) => year <= new Date().getFullYear() - 13, "Must be at least 13 years old")

export const deviceInfo = z.object({
	os: z.enum(["ios", "android", "windows", "macos", "web"]),
	osVersion: z.string(),
	model: z.string(),
	brand: z.string(),
	deviceYearClass: z.number().nullable(), // Optional due to possible null
	appVersion: z.string(),
	buildNumber: z.string(),
})

export const refreshToken = z
	.string()
	.nonempty("Refresh token is required")
	.length(24, "Invalid refresh token length")
	.regex(/^[0-9a-z]{24}$/, "Invalid refresh token format")
	.transform((val) => val.trim())

export const otpRequestPurpose = z.enum(["login", "signup"])

// Address-related primitives
export const district = z
	.string()
	.nonempty("District is required")
	.min(2, "District name is too short")
	.max(30, "District name is too long")
	.transform((val) => val.trim())

export const thana = z
	.string()
	.nonempty("Thana is required")
	.min(2, "Thana name is too short")
	.max(30, "Thana name is too long")
	.transform((val) => val.trim())

export const address = z
	.string()
	.nonempty("Address is required")
	.min(10, "Address is too short")
	.max(200, "Address is too long (max 200 characters)")
	.transform((val) => val.trim())

// Shop-specific primitives
export const shopName = z
	.string()
	.nonempty("Name is required")
	.min(3, "Name is too short")
	.max(60, "Name is too long (max 60 characters)")
	.transform((val) => val.trim())

export const shopDescription = z
	.string()
	.nonempty("Description is required")
	.min(20, "Description is too short")
	.max(500, "Description is too long (max 500 characters)")
	.transform((val) => val.trim())

// Product-specific primitives
export const productName = z
	.string()
	.nonempty("Name is required")
	.min(5, "Name is too short")
	.max(120, "Name is too long (max 120 characters)")
	.transform((val) => val.trim())

export const productDescription = z
	.string()
	.nonempty("Product description is required")
	.min(30, "Description is too short")
	.max(1000, "Description is too long (max 1000 characters)")
	.transform((val) => val.trim())

export const price = z
	.number("Price is required")
	.int("Price must be a whole number (Taka only)")
	.min(1, "Price must be at least 1 taka")
	.max(1000000, "Price cannot exceed 10,00,000 taka")

export const stock = z
	.number("Stock is required")
	.int("Stock must be a whole number")
	.min(0, "Stock cannot be negative")
	.max(100000, "Stock cannot exceed 1,00,000")

export const category = z
	.string()
	.nonempty("Category is required")
	.min(2, "Category is too short")
	.max(40, "Category is too long (max 40 characters)")
	.transform((val) => val.trim())

export const imageUrl = z.url("Invalid image URL").max(500, "Image URL is too long")

// Product status values - single source of truth (used in db schema)
export const PRODUCT_STATUSES = [
	"draft",
	"pending_review",
	"active",
	"rejected",
	"inactive",
] as const

export const productStatus = z.enum(PRODUCT_STATUSES, "Invalid product status")

// Export types for use in other files
export type DeviceInfo = z.infer<typeof deviceInfo>
export type Gender = z.infer<typeof gender>
export type OtpRequestPurpose = z.infer<typeof otpRequestPurpose>
