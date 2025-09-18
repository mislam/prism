import React, { useState } from "react"

import { VALIDATION_PATTERNS } from "@lalbag/types"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"

import { View } from "react-native"

import { router } from "expo-router"
import * as WebBrowser from "expo-web-browser"

import { Alert, Button, Text, TextInput, Svg } from "@/components/ui"
import { useAuthStore, sendOtp } from "@/modules/auth"

import "@/styles/app.css"

export default function LoginScreen() {
	const [phone, setPhone] = useState("")
	const { isLoading, clearError } = useAuthStore()

	// URLs for terms of service and privacy policy
	const TERMS_URL = "https://www.lalbag.com/terms"
	const PRIVACY_URL = "https://www.lalbag.com/privacy"

	// Phone validation helper - using shared validation pattern
	const isPhoneValid = () => {
		const trimmedPhone = phone.trim()
		return VALIDATION_PATTERNS.PHONE.test(trimmedPhone)
	}

	const handleSendOtp = async () => {
		if (!phone.trim()) {
			Alert.toast({
				variant: "error",
				message: "Please enter your phone number",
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
			keyboardShouldPersistTaps="always" // prevent keyboard dismissal when tapped outside input
			scrollEnabled={false}
			className="bg-white dark:bg-slate-900"
		>
			<View className="flex-1 justify-center gap-6 p-4">
				{/* Logo */}
				<View className="items-center">
					<Svg name="logo" width={96} height={32} />
				</View>

				{/* Title */}
				<View className="items-center">
					<Text className="mb-2 text-2xl font-bold">Welcome Back</Text>
					<Text variant="secondary">Enter your phone number to continue</Text>
				</View>

				{/* Phone Number */}
				<View>
					<Text className="mb-1 text-sm font-semibold">Phone Number</Text>
					<TextInput
						placeholder="01XXXXXXXXX"
						value={phone}
						onChangeText={setPhone}
						keyboardType="phone-pad"
						maxLength={11}
						autoFocus
					/>
					<Text variant="secondary" className="mt-2 text-sm">
						Enter your 11-digit Bangladeshi mobile phone number
					</Text>
				</View>

				{/* Continue Button */}
				<Button disabled={isLoading || !isPhoneValid()} onPress={handleSendOtp}>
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

				{/* Temporary demo links */}
				{/* <Button variant="outline" onPress={() => router.push("/(auth)/demo")} className="mt-4">
					UI Components Demo
				</Button> */}
			</View>
		</KeyboardAwareScrollView>
	)
}
