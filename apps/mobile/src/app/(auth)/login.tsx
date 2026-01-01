import React from "react"

import { Svg, Text } from "@myapp/ui/expo"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { View } from "react-native"

import * as WebBrowser from "expo-web-browser"

import { AppleSignIn } from "@/components/auth/AppleSignIn"
import { GoogleSignIn } from "@/components/auth/GoogleSignIn"
import { PhoneSignIn } from "@/components/auth/PhoneSignIn"
import { AUTH_CONFIG } from "@/config/auth"

export default function LoginScreen() {
	const insets = useSafeAreaInsets()

	// URLs for terms of service and privacy policy
	const TERMS_URL = "https://www.myapp.com/terms"
	const PRIVACY_URL = "https://www.myapp.com/privacy"

	return (
		<KeyboardAwareScrollView
			contentContainerStyle={{ flexGrow: 1 }}
			keyboardShouldPersistTaps="always" // prevent keyboard dismissal when tapped outside input fields
			scrollEnabled={false}
			className="bg-white dark:bg-slate-900"
		>
			<View
				className="flex-1 px-4"
				style={{ paddingTop: insets.top || 20, paddingBottom: insets.bottom || 20 }}
			>
				<View className="gap-8">
					{/* Logo */}
					<View className="mt-4 items-center">
						<Svg name="logo" width={64} height={64} />
					</View>

					{/* Title */}
					<View className="items-center">
						<Text className="text-2xl font-bold">Welcome Back</Text>
						<Text variant="secondary">Sign in to continue with your account</Text>
					</View>

					{/* Phone Sign-In (if enabled) */}
					{AUTH_CONFIG.phone && <PhoneSignIn />}
				</View>

				<View className="flex-1 justify-end gap-6">
					{/* Social Sign-In Buttons */}
					<View className="gap-3">
						{AUTH_CONFIG.google && <GoogleSignIn />}
						{AUTH_CONFIG.apple && <AppleSignIn />}
					</View>

					{/* Terms of Service and Privacy Policy */}
					<Text variant="secondary" className="text-center text-xs">
						By continuing, you agree to our{" "}
						<Text
							variant="primary"
							className="text-xs"
							onPress={() => WebBrowser.openBrowserAsync(TERMS_URL)}
						>
							Terms of Service
						</Text>{" "}
						and acknowledge that you have read our{" "}
						<Text
							variant="primary"
							className="text-xs"
							onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)}
						>
							Privacy Policy
						</Text>{" "}
						to learn how we collect, use, and share your data.
					</Text>
				</View>

				{/* Temporary demo links */}
				{/* <Button variant="outline" onPress={() => router.push("/(auth)/demo")} className="mt-4">
					UI Components Demo
				</Button> */}
			</View>
		</KeyboardAwareScrollView>
	)
}
