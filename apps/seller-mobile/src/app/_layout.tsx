import { useEffect } from "react"

import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"

import { useAuthStore } from "@/modules/auth"
import "@/utils/dev"

// Configure splash screen animation
SplashScreen.setOptions({
	duration: 500,
	fade: true,
})

// Prevent the splash screen from auto-hiding while we fetch resources
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
	const { isAuthenticated, isAuthLoading } = useAuthStore()

	useEffect(() => {
		if (!isAuthLoading) {
			// Hide the splash screen once authentication state is loaded
			SplashScreen.hideAsync()
		}
	}, [isAuthLoading])

	// Don't render anything while loading auth state - splash screen will show
	if (isAuthLoading) {
		return null
	}

	return (
		<Stack screenOptions={{ headerShown: false }}>
			{/* Auth routes - only accessible when NOT authenticated */}
			<Stack.Protected guard={!isAuthenticated}>
				<Stack.Screen name="(auth)" />
			</Stack.Protected>

			{/* App routes - only accessible when authenticated */}
			<Stack.Protected guard={isAuthenticated}>
				<Stack.Screen name="(tabs)" />
			</Stack.Protected>
		</Stack>
	)
}
