import React, { useEffect } from "react"

import { signInWithGoogle, useAuthStore } from "@myapp/auth/expo"
import { Alert, Button, Svg, Text } from "@myapp/ui/expo"
import { logger } from "@myapp/utils/expo"
import { GoogleSignin } from "@react-native-google-signin/google-signin"

import { router } from "expo-router"

export function GoogleSignIn() {
	const { isLoading } = useAuthStore()

	const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
	const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

	// Configure Google Sign-In
	useEffect(() => {
		if (!iosClientId || !webClientId) {
			logger.warn("Google Sign-In client IDs are not configured")
			return
		}
		GoogleSignin.configure({
			iosClientId,
			webClientId,
		})
	}, [iosClientId, webClientId])

	const handleGoogleSignIn = async () => {
		if (!iosClientId || !webClientId) {
			Alert.toast({
				variant: "error",
				title: "Configuration Error",
				message:
					"Google Sign-In is not configured. Please set EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your environment variables.",
			})
			return
		}

		try {
			// Check if Google Play Services are available (Android only)
			await GoogleSignin.hasPlayServices()

			// Sign in and get user info
			await GoogleSignin.signIn()

			// Get the ID token from the current user
			const tokens = await GoogleSignin.getTokens()

			if (!tokens?.idToken) {
				throw new Error("No ID token received from Google")
			}

			// Sign in with the ID token
			const result = await signInWithGoogle(tokens.idToken)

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
			// Handle specific error codes (both string and numeric)
			const errorCode = error.code === "10" || error.code === 10 ? "DEVELOPER_ERROR" : error.code

			if (errorCode === "IN_PROGRESS") {
				Alert.toast({
					variant: "info",
					message: "Sign-in in progress. Please wait for the current sign-in to complete.",
				})
				return
			}

			if (errorCode === "PLAY_SERVICES_NOT_AVAILABLE") {
				Alert.toast({
					variant: "error",
					message: "Google Play Services is not available. Please install it.",
				})
				return
			}

			if (errorCode === "DEVELOPER_ERROR") {
				// Log technical details for debugging (not shown to user)
				logger.debug("Google Sign-In DEVELOPER_ERROR - Configuration issue", {
					error,
					packageName: "com.viralapps.myapp",
					iosClientIdSet: !!iosClientId,
					webClientIdSet: !!webClientId,
					note: "Create Android OAuth client with SHA-1 fingerprint (even though code uses Web client ID)",
					troubleshootingUrl: "https://react-native-google-signin.github.io/docs/troubleshooting",
				})

				// Show user-friendly message
				Alert.toast({
					variant: "error",
					title: "Sign-in Error",
					message:
						"Unable to sign in with Google. Please try again later or contact support if the issue persists.",
				})
				return
			}

			// Handle email conflict error (from API)
			if (errorCode === "CONFLICT") {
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
			if (errorCode === "getTokens" && error.message?.includes("requires a user to be signed in")) {
				logger.debug("The user canceled the authorization attempt.")
				return
			}

			// Fallback error
			Alert.toast({
				variant: "error",
				message:
					`Failed to sign in with Google.\nCode: ${errorCode}` +
					(error.message ? `\nMessage: ${error.message}` : ""),
			})
		}
	}

	return (
		<Button onPress={handleGoogleSignIn} disabled={isLoading} variant="outline">
			<Svg name="google" width={24} height={24} />
			<Text className="ml-2 text-center text-base font-semibold">
				{isLoading ? "Signing in..." : "Sign in with Google"}
			</Text>
		</Button>
	)
}
