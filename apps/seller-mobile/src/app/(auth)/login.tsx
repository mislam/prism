import React, { useState } from "react"

import { sendOtp, useAuthStore } from "@lalbag/auth/expo"
import { isValid, validationError } from "@lalbag/types"
import { Alert, Button, Svg, Text, TextInput } from "@lalbag/ui/expo"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { View } from "react-native"

import { router } from "expo-router"
import * as WebBrowser from "expo-web-browser"

export default function LoginScreen() {
	const [phone, setPhone] = useState("")
	const { isLoading, clearError } = useAuthStore()
	const insets = useSafeAreaInsets()

	// URLs for terms of service and privacy policy
	const TERMS_URL = "https://www.lalbag.com/terms"
	const PRIVACY_URL = "https://www.lalbag.com/privacy"

	const handleSendOtp = async () => {
		if (!isValid("phone", phone)) {
			Alert.toast({
				variant: "error",
				message: validationError("phone", phone),
			})
			return
		}

		try {
			clearError()
			const { userExists } = await sendOtp({
				phone: phone.trim(),
				purpose: "login",
			})

			if (userExists) {
				// User exists, go to OTP screen
				router.push({
					pathname: "/(auth)/otp",
					params: { phone: phone.trim(), purpose: "login" },
				})
			} else {
				// User doesn't exist, go to signup
				router.push({
					pathname: "/(auth)/signup",
					params: { phone: phone.trim() },
				})
			}
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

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
						<Svg name="logo" width={96} height={32} />
					</View>

					{/* Title */}
					<View className="items-center">
						<Text className="text-2xl font-bold">Welcome Back</Text>
						<Text variant="secondary">Enter your phone number to continue</Text>
					</View>

					{/* Phone Number */}
					<View>
						<Text className="mb-1 text-sm font-semibold">Phone Number</Text>
						<TextInput
							autoFocus
							placeholder="01XXXXXXXXX"
							value={phone}
							onChangeText={setPhone}
							keyboardType="number-pad"
							maxLength={11}
						/>
						<Text variant="secondary" className="mt-2 text-sm">
							Enter your 11-digit Bangladeshi mobile number
						</Text>
					</View>
				</View>

				<View className="flex-1 justify-end gap-6">
					{/* Continue Button */}
					<Button disabled={isLoading || !isValid("phone", phone)} onPress={handleSendOtp}>
						{isLoading ? "Please wait..." : "Continue"}
					</Button>

					{/* Terms of Service and Privacy Policy */}
					<Text variant="secondary" className="text-center text-xs">
						By continuing, you agree to our{" "}
						<Text
							variant="link"
							className="text-xs"
							onPress={() => WebBrowser.openBrowserAsync(TERMS_URL)}
						>
							Terms of Service
						</Text>{" "}
						and acknowledge that you have read our{" "}
						<Text
							variant="link"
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
