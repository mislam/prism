import React, { useEffect, useState } from "react"

import { signInWithApple, useAuthStore } from "@myapp/auth/expo"
import { Alert, Button, Svg, Text } from "@myapp/ui/expo"
import { logger } from "@myapp/utils/expo"

import { Platform } from "react-native"

import * as AppleAuthentication from "expo-apple-authentication"
import { router } from "expo-router"

export function AppleSignIn() {
	const { isLoading } = useAuthStore()
	const [isAvailable, setIsAvailable] = useState(false)

	// Check if Apple Authentication is available
	useEffect(() => {
		const checkAvailability = async () => {
			const available = await AppleAuthentication.isAvailableAsync()
			setIsAvailable(available)
		}
		checkAvailability()
	}, [])

	// Don't show button on Android or if Apple Auth is not available
	if (Platform.OS !== "ios" || !isAvailable) {
		return null
	}

	const handleAppleSignIn = async () => {
		try {
			// Request Apple authentication
			const credential = await AppleAuthentication.signInAsync({
				requestedScopes: [
					AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
					AppleAuthentication.AppleAuthenticationScope.EMAIL,
				],
			})

			if (!credential.identityToken) {
				throw new Error("No identity token received from Apple")
			}

			// Sign in with the ID token
			const result = await signInWithApple(credential.identityToken)

			// Check if signup is needed
			if (result?.needsSignup && result.provider && result.providerId) {
				router.push({
					pathname: "/(auth)/signup",
					params: {
						provider: result.provider,
						providerId: result.providerId,
						email: result.email || "",
					},
				})
				return
			}

			// Navigate to home
			router.replace("/")
		} catch (error: any) {
			// Handle email conflict error (from API)
			if (error.code === "CONFLICT") {
				Alert.toast({
					variant: "error",
					title: "Email already in use",
					message:
						error.error ||
						error.message ||
						"This email is already associated with another account.",
				})
				return
			}

			// Handle user cancellation
			if (error.code === "ERR_REQUEST_CANCELED") {
				logger.debug("The user canceled the authorization attempt.")
				return
			}

			// Fallback error
			Alert.toast({
				variant: "error",
				message:
					`Failed to sign in with Apple.\nCode: ${error.code}` +
					(error.message ? `\nMessage: ${error.message}` : ""),
			})
		}
	}

	return (
		<Button onPress={handleAppleSignIn} disabled={isLoading} variant="outline">
			<Svg name="apple" width={24} height={24} />
			<Text className="ml-2 text-center text-base font-semibold">
				{isLoading ? "Signing in..." : "Sign in with Apple"}
			</Text>
		</Button>
	)
}
