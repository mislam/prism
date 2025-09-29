import { type LoginRequest, type OtpRequest, type SignupRequest } from "@lalbag/schemas"
import { type OtpResponse, type TokenResponse } from "@lalbag/types"
import { getDeviceInfo } from "@lalbag/utils/expo"

import { api, logOut, refreshTokens } from "./api"
import { useAuthStore } from "./store"
import { setErrorState } from "./util"

/**
 * Injects device info into the request
 * @param req - The request object
 */
const injectDeviceInfo = (req: SignupRequest | LoginRequest) => {
	req.deviceInfo = getDeviceInfo()
}

export const sendOtp = async (req: OtpRequest) => {
	useAuthStore.setState({ isLoading: true, error: null })
	try {
		const { data } = await api.post<OtpResponse>("/auth/otp", req)
		useAuthStore.setState({ isLoading: false, phone: req.phone, otpSent: true })
		return { userExists: data.userExists }
	} catch (error) {
		throw setErrorState(error)
	}
}

export const signUp = async (req: SignupRequest) => {
	useAuthStore.setState({ isLoading: true, error: null })
	try {
		injectDeviceInfo(req)
		const { data } = await api.post<TokenResponse>("/auth/signup", req)
		useAuthStore.setState({
			accessToken: data.accessToken,
			refreshToken: data.refreshToken,
			isAuthenticated: true,
			isSeller: data.isSeller,
		})
		useAuthStore.getState().clearUI()
	} catch (error) {
		throw setErrorState(error)
	}
}

export const logIn = async (req: LoginRequest) => {
	useAuthStore.setState({ isLoading: true, error: null })
	try {
		injectDeviceInfo(req)
		const { data } = await api.post<TokenResponse>("/auth/login", req)
		useAuthStore.setState({
			accessToken: data.accessToken,
			refreshToken: data.refreshToken,
			isAuthenticated: true,
			isSeller: data.isSeller,
		})
		useAuthStore.getState().clearUI()
	} catch (error) {
		throw setErrorState(error)
	}
}

export { refreshTokens, logOut } // implemented in api.ts to avoid circular dependency
