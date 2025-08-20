import { eq } from "drizzle-orm"
import { sign } from "hono/jwt"
import { z } from "zod"

import { AUTH_CONFIG } from "./config"

import type { TokenResponse, OTPVerificationResult } from "./types"
import type { Handler } from "@/utils/validation"
import type { Context, Hono } from "hono"

import { getDb } from "@/adapters/database"
import { sendOTP } from "@/adapters/sms"
import { auth, otps, tokens, users } from "@/db/schema"
import { daysFromNow, minutesAgo, minutesFromNow, now } from "@/utils/date"
import { getEnv } from "@/utils/env"
import { res } from "@/utils/response"
import { ValidationSchemas, validate } from "@/utils/validation"

// Generate a 6-digit OTP using Web Crypto (Workers-native)
const generateOTP = (): string => {
	let otp = ""
	for (let i = 0; i < 6; i++) {
		const buffer = new Uint8Array(1)
		crypto.getRandomValues(buffer)
		otp += (buffer[0] % 10).toString()
	}
	return otp
}

// Generate an access token with configurable expiry
const generateAccessToken = async (c: Context, userId: string): Promise<string> => {
	const issuedAt = Math.floor(Date.now() / 1000) // added for traceability
	const expiresAt = issuedAt + AUTH_CONFIG.ACCESS_TOKEN_EXPIRY_MINUTES * 60
	const algorithm = "HS256"
	return sign({ sub: userId, iat: issuedAt, exp: expiresAt }, getEnv(c).JWT_SECRET, algorithm)
}

/**
 * Generates a crypto-safe, fixed 24-character refresh token in base36 (0-9, a-z).
 * Features: 128-bit entropy, collision-resistant, URL-safe, lowercase alphanumeric.
 * @returns A 24-character base36 string, e.g., "tz4a98xxat96iws9zmbrgj3a".
 */
export const generateRefreshToken = (): string => {
	// Generate 16 bytes (128 bits) for maximum entropy
	const bytes = new Uint8Array(16)
	crypto.getRandomValues(bytes)

	// Convert bytes to a big integer
	let num = 0n
	for (let i = 0; i < bytes.length; i++) {
		num = (num << 8n) + BigInt(bytes[i])
	}

	// Convert to base36 and ensure exactly 24 characters
	return num.toString(36).padStart(24, "0").slice(-24)
}

/**
 * Check if token was recently refreshed (within cooldown period)
 * @param lastUsedAt - Last time the token was used
 * @returns true if recently refreshed (should block), false if refresh allowed
 */
const recentlyRefreshed = (lastUsedAt: Date | null): boolean => {
	if (!lastUsedAt) {
		return false
	}

	const timeSinceLastUse = now().getTime() - lastUsedAt.getTime()
	const cooldownMs = AUTH_CONFIG.REFRESH_COOLDOWN_MINUTES * 60 * 1000

	return timeSinceLastUse < cooldownMs
}

// OTP Request Validation Schema
const otpRequestSchema = z.object({
	phone: ValidationSchemas.phone,
	purpose: ValidationSchemas.otpRequestPurpose,
})

// Request OTP with rate limiting
const requestOTP: Handler<typeof otpRequestSchema> = async (c) => {
	const { phone, purpose } = c.get("validated") // Retrieve validated data from context

	const db = getDb(c)
	const [recentOTP] = await db.select().from(otps).where(eq(otps.phone, phone)).limit(1)

	// Check if an OTP was requested recently (within cooldown period)
	if (
		recentOTP &&
		recentOTP.createdAt &&
		recentOTP.createdAt > minutesAgo(AUTH_CONFIG.OTP_COOLDOWN_MINUTES)
	) {
		return res.otpRateLimited(c)
	}

	// Check if user exists
	let userExists = false
	const [existingAuth] = await db.select().from(auth).where(eq(auth.phone, phone)).limit(1)
	if (existingAuth) {
		// Check if user profile exists for this auth record
		const [existingUser] = await db
			.select()
			.from(users)
			.where(eq(users.id, existingAuth.id))
			.limit(1)
		userExists = !!existingUser
	}

	if ("login" === purpose) {
		// For login purpose, skip sending OTP if user doesn't exist
		if (!userExists) {
			return res.ok(c, { message: "User not found", userExists: false })
		}
	} else if ("signup" === purpose) {
		// For signup purpose, return error if user already exists
		if (userExists) {
			return res.userExists(c, "User already exists. Please login instead.")
		}
	}

	const otpCode = generateOTP()
	const expiresAt = minutesFromNow(AUTH_CONFIG.OTP_EXPIRY_MINUTES)

	try {
		await db
			.insert(otps)
			.values({ phone, code: otpCode, expiresAt, attempts: 0, createdAt: now() })
			.onConflictDoUpdate({
				target: otps.phone,
				set: { code: otpCode, expiresAt, attempts: 0, createdAt: now() },
			})

		// Defer SMS sending so the response is fast; logs/HTTP happen in background
		c.executionCtx.waitUntil(sendOTP(c, phone, otpCode))
	} catch (error) {
		console.error("Failed to save OTP to database:", error)
		return res.databaseError(c, "Failed to process OTP request")
	}

	// Return response with userExists flag for login purpose
	return res.ok(c, {
		message: "OTP sent",
		...(purpose === "login" && { userExists: true }),
	})
}

// Common OTP verification logic
const verifyOTPCode = async (
	c: Context,
	phone: string,
	code: string,
): Promise<OTPVerificationResult> => {
	const db = getDb(c)
	const [otp] = await db.select().from(otps).where(eq(otps.phone, phone)).limit(1)

	// Check if OTP exists and hasn't exceeded max attempts
	if (!otp) {
		return {
			success: false,
			errorCode: "OTP_NOT_FOUND",
			error: "No OTP found for this phone number",
		}
	}

	if (otp.expiresAt < now()) {
		// Clean up expired OTP
		await db.delete(otps).where(eq(otps.phone, phone))
		return { success: false, errorCode: "OTP_EXPIRED", error: "OTP has expired" }
	}

	if ((otp.attempts ?? 0) >= AUTH_CONFIG.OTP_MAX_ATTEMPTS) {
		// Clean up OTP that has exceeded max attempts
		await db.delete(otps).where(eq(otps.phone, phone))
		return {
			success: false,
			errorCode: "TOO_MANY_OTP_ATTEMPTS",
			error: "Too many failed attempts. Please request a new OTP.",
		}
	}

	// Check if OTP code matches
	if (otp.code !== code) {
		// Increment attempts and check if we've exceeded the limit
		const newAttempts = (otp.attempts ?? 0) + 1
		await db.update(otps).set({ attempts: newAttempts }).where(eq(otps.phone, phone))

		if (newAttempts >= AUTH_CONFIG.OTP_MAX_ATTEMPTS) {
			// Clean up OTP that has now exceeded max attempts
			await db.delete(otps).where(eq(otps.phone, phone))
			return {
				success: false,
				errorCode: "TOO_MANY_OTP_ATTEMPTS",
				error: "Too many failed attempts. Please request a new OTP.",
			}
		}

		return { success: false, errorCode: "INVALID_OTP", error: "Invalid OTP code" }
	}

	// OTP is valid - clean it up
	await db.delete(otps).where(eq(otps.phone, phone))
	return { success: true }
}

// Common token issuance logic for mobile clients
const issueTokens = async (
	c: Context,
	authId: string,
	deviceInfo?: string,
): Promise<TokenResponse> => {
	const db = getDb(c)

	// Issue access token + refresh token
	const accessToken = await generateAccessToken(c, authId)
	const refreshToken = generateRefreshToken()
	const expiresAt = daysFromNow(AUTH_CONFIG.REFRESH_TOKEN_EXPIRY_DAYS)

	await db.insert(tokens).values({
		authId,
		token: refreshToken,
		expiresAt,
		deviceInfo,
	})

	return { accessToken, refreshToken }
}

// Signup Validation Schema
const signupSchema = z.object({
	phone: ValidationSchemas.phone,
	code: ValidationSchemas.otp,
	name: ValidationSchemas.name,
	gender: ValidationSchemas.gender,
	birthYear: ValidationSchemas.birthYear,
	deviceInfo: ValidationSchemas.deviceInfo,
})

// Signup: Create new user profile upon successful OTP verification
const signup: Handler<typeof signupSchema> = async (c) => {
	const { phone, code, name, gender, birthYear, deviceInfo } = c.get("validated")

	// Verify OTP first
	const otpResult = await verifyOTPCode(c, phone, code)
	if (!otpResult.success) {
		// Map OTP error codes to specific API error codes
		switch (otpResult.errorCode) {
			case "OTP_EXPIRED":
				return res.expiredOtp(c)
			case "TOO_MANY_OTP_ATTEMPTS":
				return res.tooManyOtpAttempts(c)
			case "INVALID_OTP":
				return res.invalidOtp(c)
			case "OTP_NOT_FOUND":
				return res.unauthorized(c, otpResult.error || "OTP verification failed")
			default:
				return res.unauthorized(c, otpResult.error || "OTP verification failed")
		}
	}

	const db = getDb(c)

	// Check if user already exists (auth + user profile)
	const [existingAuth] = await db.select().from(auth).where(eq(auth.phone, phone)).limit(1)
	if (existingAuth) {
		// Check if user profile exists for this auth record
		const [existingUser] = await db
			.select()
			.from(users)
			.where(eq(users.id, existingAuth.id))
			.limit(1)
		if (existingUser) {
			return res.userExists(c, "User already exists. Please login instead.")
		}
		// This case shouldn't happen in normal flow, but handle gracefully
		return res.profileIncomplete(c, "Account setup incomplete. Please contact support.")
	}

	// Create new user (auth + user profile)
	const [newAuth] = await db.insert(auth).values({ phone }).returning()
	try {
		// Create user profile
		await db.insert(users).values({
			id: newAuth.id,
			name,
			gender,
			birthYear,
		})
	} catch (error) {
		// If user creation fails, clean up auth record in background
		c.executionCtx.waitUntil(db.delete(auth).where(eq(auth.id, newAuth.id)))
		throw error
	}

	// Issue authentication tokens
	const tokens = await issueTokens(c, newAuth.id, deviceInfo)

	return res.created(c, tokens)
}

// Login Validation Schema
const loginSchema = z.object({
	phone: ValidationSchemas.phone,
	code: ValidationSchemas.otp,
	deviceInfo: ValidationSchemas.deviceInfo,
})

// Login: Login existing user with OTP verification
const login: Handler<typeof loginSchema> = async (c) => {
	const { phone, code, deviceInfo } = c.get("validated")

	// Verify OTP first
	const otpResult = await verifyOTPCode(c, phone, code)
	if (!otpResult.success) {
		// Map OTP error codes to specific API error codes
		switch (otpResult.errorCode) {
			case "OTP_EXPIRED":
				return res.expiredOtp(c)
			case "TOO_MANY_OTP_ATTEMPTS":
				return res.tooManyOtpAttempts(c)
			case "INVALID_OTP":
				return res.invalidOtp(c)
			case "OTP_NOT_FOUND":
				return res.unauthorized(c, otpResult.error || "OTP verification failed")
			default:
				return res.unauthorized(c, otpResult.error || "OTP verification failed")
		}
	}

	const db = getDb(c)

	// Check if user exists
	const [existingAuth] = await db.select().from(auth).where(eq(auth.phone, phone)).limit(1)
	if (!existingAuth) {
		return res.userNotFound(c, "User not found. Please sign up first.")
	}

	// Ensure user profile exists (data consistency check)
	const [existingUser] = await db.select().from(users).where(eq(users.id, existingAuth.id)).limit(1)
	if (!existingUser) {
		return res.profileIncomplete(c, "User profile incomplete. Please sign up again.")
	}

	// Issue authentication tokens
	const tokens = await issueTokens(c, existingAuth.id, deviceInfo)

	return res.ok(c, tokens)
}

// Refresh Tokens Validation Schema
const refreshTokensSchema = z.object({
	refreshToken: ValidationSchemas.refreshToken,
})

// Refresh Access Token - Uses refresh token to get new access token
const refreshTokens: Handler<typeof refreshTokensSchema> = async (c) => {
	const { refreshToken } = c.get("validated")

	const db = getDb(c)
	const [token] = await db.select().from(tokens).where(eq(tokens.token, refreshToken)).limit(1)

	// Verify refresh token is valid and not expired
	if (!token || token.revokedAt || token.expiresAt < now()) {
		return res.invalidRefreshToken(c)
	}

	// Get the auth record from the refresh token
	const [authRecord] = await db.select().from(auth).where(eq(auth.id, token.authId)).limit(1)
	if (!authRecord) {
		return res.unauthorized(c, "User not found")
	}

	// Check cooldown: prevent rapid refresh abuse
	if (recentlyRefreshed(token.lastUsedAt)) {
		return res.rateLimited(c)
	}

	// Generate new refresh token and update existing record
	const newRefreshToken = generateRefreshToken()
	const expiresAt = daysFromNow(AUTH_CONFIG.REFRESH_TOKEN_EXPIRY_DAYS)

	await db
		.update(tokens)
		.set({
			token: newRefreshToken,
			expiresAt,
			lastUsedAt: now(),
		})
		.where(eq(tokens.token, refreshToken))

	const accessToken = await generateAccessToken(c, token.authId)
	return res.ok(c, { accessToken, refreshToken: newRefreshToken })
}

// Logout Validation Schema
const logoutSchema = z.object({
	refreshToken: ValidationSchemas.refreshToken,
})

// Logout - Revoke refresh token
const logout: Handler<typeof logoutSchema> = async (c) => {
	const { refreshToken } = c.get("validated")

	const db = getDb(c)
	const [token] = await db.select().from(tokens).where(eq(tokens.token, refreshToken)).limit(1)
	if (token && !token.revokedAt) {
		await db.update(tokens).set({ revokedAt: now() }).where(eq(tokens.token, refreshToken))
	} else {
		return res.unauthorized(c, "Invalid refresh token")
	}
	return res.ok(c, { message: "Logged out" })
}

export const registerRoutes = (app: Hono) => {
	app.post("/auth/otp", validate(otpRequestSchema), requestOTP)
	app.post("/auth/signup", validate(signupSchema), signup)
	app.post("/auth/login", validate(loginSchema), login)
	app.post("/auth/token/refresh", validate(refreshTokensSchema), refreshTokens)
	app.post("/auth/logout", validate(logoutSchema), logout)
}
