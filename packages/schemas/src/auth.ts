import { z } from "zod"

import {
	birthYear,
	deviceInfo,
	gender,
	otp,
	otpRequestPurpose,
	phone,
	refreshToken,
	userName,
} from "./primitives"

// OTP Request Validation Schema
export const otpRequestSchema = z.object({
	phone: phone,
	purpose: otpRequestPurpose,
})

// Signup Validation Schema
export const signupSchema = z.object({
	phone: phone,
	code: otp,
	name: userName,
	gender: gender,
	birthYear: birthYear,
	deviceInfo: deviceInfo.optional(), // optional for flexibility (although required by the database)
})

// Login Validation Schema
export const loginSchema = z.object({
	phone: phone,
	code: otp,
	deviceInfo: deviceInfo.optional(), // optional for flexibility (although required by the database)
})

// Refresh Tokens Validation Schema
export const refreshTokensSchema = z.object({
	refreshToken: refreshToken,
})

// Logout Validation Schema
export const logoutSchema = z.object({
	refreshToken: refreshToken,
})

// Export types for use in other files
export type OtpRequest = z.infer<typeof otpRequestSchema>
export type SignupRequest = z.infer<typeof signupSchema>
export type LoginRequest = z.infer<typeof loginSchema>
export type RefreshTokensRequest = z.infer<typeof refreshTokensSchema>
export type LogoutRequest = z.infer<typeof logoutSchema>
