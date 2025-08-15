import { zValidator } from "@hono/zod-validator"
import type { Context } from "hono"
import { z } from "zod"
import { res } from "@/utils/response"

// Common validation patterns
export const VALIDATION_PATTERNS = {
	// Bangladesh phone number: 01[1-9] + 8 digits
	PHONE: /^01[1-9]\d{8}$/,
	// OTP: exactly 6 digits
	OTP: /^\d{6}$/,
	// Name: letters, spaces, hyphens, apostrophes, 1-100 chars
	NAME: /^[a-zA-Z\u00C0-\u017F\s\-']{1,100}$/,
	// Device info: alphanumeric, spaces, hyphens, parentheses, 1-200 chars
	DEVICE_INFO: /^[a-zA-Z0-9\s\-\(\)\.]{1,200}$/,
	// Email: standard email format
	EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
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

	deviceInfo: z
		.string()
		.regex(VALIDATION_PATTERNS.DEVICE_INFO, "Device info contains invalid characters")
		.max(200, "Device info too long")
		.optional()
		.transform((val) => val?.trim()),

	email: z
		.string()
		.regex(VALIDATION_PATTERNS.EMAIL, "Invalid email format")
		.max(255, "Email too long")
		.optional()
		.transform((val) => val?.trim().toLowerCase()),

	refreshToken: z
		.string()
		.length(24, "Invalid refresh token length")
		.regex(/^[0-9a-z]{24}$/, "Invalid refresh token format")
		.transform((val) => val.trim()),
}

// Export types for use in other files
export type ValidationSchemas = typeof ValidationSchemas

// Type for validated route handlers
export type Handler<T extends z.ZodSchema> = (
	c: Context<{ Variables: { validated: z.infer<T> } }>,
) => Response | Promise<Response>

/**
 * Creates a JSON validator middleware with consistent error handling
 * @param schema - Zod schema for validation
 * @returns Hono middleware for JSON validation
 */
export const validate = <T extends z.ZodSchema>(schema: T) =>
	zValidator("json", schema, (result, c: Context<{ Variables: { validated: z.infer<T> } }>) => {
		if (!result.success) {
			return res.validationError(c, result.error.issues)
		}
		c.set("validated", result.data)
	})
