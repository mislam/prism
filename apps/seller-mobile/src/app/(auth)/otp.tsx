import React, { useState, useRef, useEffect } from "react"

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

import { router, useLocalSearchParams } from "expo-router"

import { useAuthStore, sendOtp, signUp, logIn } from "@/modules/auth"

import "@/styles/app.css"

export default function OtpScreen() {
	const { phone, purpose, name, gender, birthYear } = useLocalSearchParams<{
		phone: string
		purpose: "login" | "signup"
		name?: string
		gender?: string
		birthYear?: string
	}>()
	const [otp, setOtp] = useState(["", "", "", "", "", ""])
	const [resendTimer, setResendTimer] = useState(0)
	const inputRefs = useRef<TextInput[]>([])

	const { isLoading, error, clearError } = useAuthStore()

	// Clear any previous errors when component mounts
	useEffect(() => {
		clearError()
	}, [clearError])

	// Resend timer effect
	useEffect(() => {
		if (resendTimer > 0) {
			const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
			return () => clearTimeout(timer)
		}
	}, [resendTimer])

	const handleOtpChange = (text: string, index: number) => {
		const newOtp = [...otp]
		newOtp[index] = text
		setOtp(newOtp)

		// Auto-focus next input
		if (text && index < 5) {
			inputRefs.current[index + 1]?.focus()
		}
	}

	const handleKeyPress = (e: any, index: number) => {
		// Handle backspace
		if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
			inputRefs.current[index - 1]?.focus()
		}
	}

	const handleVerifyOtp = async () => {
		const code = otp.join("")
		if (code.length !== 6) {
			Alert.alert("Error", "Please enter the complete 6-digit OTP")
			return
		}

		if (!phone) {
			Alert.alert("Error", "Phone number not found")
			return
		}

		try {
			clearError()

			if (purpose === "signup") {
				// For signup, use the stored signup data
				if (!name || !gender || !birthYear) {
					Alert.alert("Error", "Signup data not found. Please try again.")
					return
				}

				await signUp({
					phone,
					code,
					name,
					gender: gender as "male" | "female",
					birthYear: parseInt(birthYear),
				})
				router.replace("/")
			} else {
				// For login, proceed with login
				await logIn({ phone, code })
				router.replace("/")
			}
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

	const handleResendOtp = async () => {
		if (!phone) {
			Alert.alert("Error", "Phone number not found")
			return
		}

		try {
			clearError()
			await sendOtp({ phone, purpose })
			setResendTimer(60) // Start 60-second timer
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

	const handleBack = () => {
		router.back()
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
							<Text className="mb-2 text-3xl font-bold text-gray-900">Verify OTP</Text>
							<Text className="text-base text-gray-600">
								Enter the 6-digit code sent to {phone}
							</Text>
						</View>

						<View className="mb-6">
							<Text className="mb-4 font-medium text-gray-700">Enter OTP</Text>
							<View className="flex-row justify-between">
								{otp.map((digit, index) => (
									<TextInput
										key={index}
										ref={(ref) => {
											if (ref) inputRefs.current[index] = ref
										}}
										className="h-12 w-12 rounded-lg border border-gray-300 text-center text-xl font-semibold"
										value={digit}
										onChangeText={(text) => handleOtpChange(text, index)}
										onKeyPress={(e) => handleKeyPress(e, index)}
										keyboardType="numeric"
										maxLength={1}
										autoFocus={index === 0}
									/>
								))}
							</View>
						</View>

						{error && (
							<View className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
								<Text className="text-sm text-red-600">{error}</Text>
							</View>
						)}

						<TouchableOpacity
							className={`mb-4 rounded-lg px-6 py-4 ${isLoading ? "bg-gray-400" : "bg-blue-600"}`}
							onPress={handleVerifyOtp}
							disabled={isLoading}
							activeOpacity={0.8}
						>
							<Text className="text-center text-lg font-semibold text-white">
								{isLoading ? "Verifying..." : "Verify OTP"}
							</Text>
						</TouchableOpacity>

						<TouchableOpacity
							className="mb-4 rounded-lg border border-gray-300 px-6 py-4"
							onPress={handleResendOtp}
							disabled={resendTimer > 0 || isLoading}
							activeOpacity={0.8}
						>
							<Text className="text-center text-lg font-semibold text-gray-700">
								{resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
							</Text>
						</TouchableOpacity>

						<TouchableOpacity
							className="rounded-lg px-6 py-4"
							onPress={handleBack}
							activeOpacity={0.8}
						>
							<Text className="text-center text-lg font-semibold text-gray-500">Back</Text>
						</TouchableOpacity>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</View>
	)
}
