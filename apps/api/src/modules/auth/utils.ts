import { createId } from "@paralleldrive/cuid2"
import { eq } from "drizzle-orm"
import type { Context } from "hono"
import { getCookie } from "hono/cookie"
import { sign, verify } from "hono/jwt"
import { getDb } from "@/adapters/database"
import { tokens } from "@/db/schema"
import { now } from "@/utils/date"
import { getEnv } from "@/utils/env"

// Authentication configuration constants
export const AUTH_CONFIG = {
	JWT_EXPIRY_MINUTES: 30,
	REFRESH_TOKEN_EXPIRY_DAYS: 30,
	SESSION_EXPIRY_DAYS: 30,
	OTP_EXPIRY_MINUTES: 5,
	OTP_COOLDOWN_MINUTES: 1,
	OTP_MAX_ATTEMPTS: 3,
	ROTATION_COOLDOWN_SECONDS: 5 * 60, // 5 minutes - prevents rapid token rotation abuse
} as const

// Typed JWT payload used across the API
export interface JWTPayload {
	sub: string
	exp: number
	iat?: number
}

// Generate a 6-digit OTP using Web Crypto (Workers-native)
export const generateOTP = (): string => {
	let otp = ""
	for (let i = 0; i < 6; i++) {
		const buffer = new Uint8Array(1)
		crypto.getRandomValues(buffer)
		otp += (buffer[0] % 10).toString()
	}
	return otp
}

// Generate a JWT with configurable expiry
export const generateJWT = async (c: Context, userId: string): Promise<string> => {
	const issuedAt = Math.floor(Date.now() / 1000) // added for traceability
	const expiresAt = issuedAt + AUTH_CONFIG.JWT_EXPIRY_MINUTES * 60
	const algorithm = "HS256"
	return sign({ sub: userId, iat: issuedAt, exp: expiresAt }, getEnv(c).JWT_SECRET, algorithm)
}

// Verify a JWT
export const verifyJWT = async (c: Context, token: string): Promise<JWTPayload> => {
	const payload = (await verify(token, getEnv(c).JWT_SECRET)) as unknown as JWTPayload
	return payload
}

// Generate a secure random token for refresh tokens or sessions
export const generateToken = (): string => {
	return createId()
}

/**
 * Resolve authenticated user id by token possession:
 * - Mobile: via refresh token (body)
 * - Web: via session cookie
 * Returns user id or null when not authenticated/invalid.
 */
export const getUserIdFromTokenOrSession = async (
	c: Context,
	refreshToken?: string,
): Promise<string | null> => {
	const db = getDb(c)

	if (refreshToken) {
		// Mobile: refresh token possession
		const [token] = await db.select().from(tokens).where(eq(tokens.token, refreshToken)).limit(1)
		if (token && token.type === "refresh_token" && !token.revokedAt && token.expiresAt > now()) {
			return token.authId
		}
	} else {
		// Web: session cookie possession
		const sessionToken = getCookie(c, "session")
		if (sessionToken) {
			const [token] = await db.select().from(tokens).where(eq(tokens.token, sessionToken)).limit(1)
			if (token && token.type === "session" && !token.revokedAt && token.expiresAt > now()) {
				return token.authId
			}
		}
	}

	return null
}

/**
 * Check if token was recently rotated (within cooldown period)
 * @param lastUsedAt - Last time the token was used
 * @returns true if recently rotated (should block), false if rotation allowed
 */
export const recentlyRotated = (lastUsedAt: Date | null): boolean => {
	if (!lastUsedAt) {
		return false
	}

	const timeSinceLastUse = now().getTime() - lastUsedAt.getTime()
	const cooldownMs = AUTH_CONFIG.ROTATION_COOLDOWN_SECONDS * 1000

	return timeSinceLastUse < cooldownMs
}
