// Domain-specific schemas
export * from "./auth"
export * from "./shop"

// Re-export commonly used types for convenience
export type { DeviceInfo, Gender, OtpRequestPurpose } from "./primitives"

export type {
	OtpRequest,
	SignupRequest,
	LoginRequest,
	RefreshTokensRequest,
	LogoutRequest,
} from "./auth"

export type { ShopRequest } from "./shop"
