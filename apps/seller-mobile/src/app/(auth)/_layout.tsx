import React, { useEffect } from "react"

import { useAuthStore } from "@lalbag/auth/expo"
import { Alert } from "@lalbag/ui/expo"

import { Stack } from "expo-router"

export default function AuthLayout() {
	const { error, clearError } = useAuthStore()

	// Clear any previous errors when auth layout mounts
	useEffect(() => {
		clearError()
	}, [clearError])

	// Show error as toast when error state changes
	useEffect(() => {
		if (error) {
			Alert.toast({
				variant: "error",
				message: error,
			})
		}
	}, [error])

	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="login" />
			<Stack.Screen name="signup" />
			<Stack.Screen name="otp" />
			<Stack.Screen name="demo" />
		</Stack>
	)
}
