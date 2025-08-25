import React, { useState, useEffect } from "react"

import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	Alert,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
} from "react-native"

import { router } from "expo-router"

import { useAuthStore, sendOtp } from "@/modules/auth"

import "@/styles/app.css"

export default function LoginScreen() {
	const [phone, setPhone] = useState("")
	const { isLoading, error, clearError } = useAuthStore()

	// Clear any previous errors when component mounts
	useEffect(() => {
		clearError()
	}, [clearError])

	const handleSendOtp = async () => {
		if (!phone.trim()) {
			Alert.alert("Error", "Please enter your phone number")
			return
		}

		// Basic phone validation (Bangladesh format)
		const phoneRegex = /^01[3-9]\d{8}$/
		if (!phoneRegex.test(phone.trim())) {
			Alert.alert("Error", "Please enter a valid Bangladesh phone number")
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
		<View className="flex-1 bg-white">
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				className="flex-1"
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
			>
				<ScrollView
					contentContainerStyle={{ flexGrow: 1 }}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					<View className="flex-1 justify-center px-6">
						<View className="mb-8">
							<Text className="mb-2 text-3xl font-bold text-gray-900">Welcome Back</Text>
							<Text className="text-base text-gray-600">Enter your phone number to continue</Text>
						</View>

						<View className="mb-6">
							<Text className="mb-2 font-medium text-gray-700">Phone Number</Text>
							<TextInput
								className="rounded-lg border border-gray-300 px-4 py-3 text-lg"
								placeholder="01XXXXXXXXX"
								value={phone}
								onChangeText={setPhone}
								keyboardType="phone-pad"
								maxLength={11}
								autoFocus
								returnKeyType="done"
							/>
							<Text className="mt-1 text-sm text-gray-500">
								Enter your 11-digit Bangladesh phone number
							</Text>
						</View>

						{error && (
							<View className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
								<Text className="text-sm text-red-600">{error}</Text>
							</View>
						)}

						<TouchableOpacity
							className={`rounded-lg px-6 py-4 ${isLoading ? "bg-gray-400" : "bg-blue-600"}`}
							onPress={handleSendOtp}
							disabled={isLoading}
							activeOpacity={0.8}
						>
							<Text className="text-center text-lg font-semibold text-white">
								{isLoading ? "Sending..." : "Continue"}
							</Text>
						</TouchableOpacity>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</View>
	)
}
