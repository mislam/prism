import React, { useState, useRef, useEffect } from "react"

import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import colors from "tailwindcss/colors"

import { View, TouchableOpacity } from "react-native"

import { router, useLocalSearchParams } from "expo-router"

import { Text, Button, OtpInput, Alert, Icon } from "@/components/ui"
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
	const [resendTimer, setResendTimer] = useState(60)
	const otpInputRef = useRef<{ reset: () => void }>(null)

	const { isLoading, clearError } = useAuthStore()
	const insets = useSafeAreaInsets()

	// Resend timer effect
	useEffect(() => {
		if (resendTimer > 0) {
			const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
			return () => clearTimeout(timer)
		}
	}, [resendTimer])

	const handleVerifyOtp = async (code: string) => {
		if (!phone) {
			Alert.toast({
				variant: "error",
				message: "Phone number not found",
			})
			return false
		}

		try {
			clearError()

			if (purpose === "signup") {
				// For signup, use the stored signup data
				if (!name || !gender || !birthYear) {
					Alert.toast({
						variant: "error",
						message: "Signup data not found. Please try again.",
					})
					return false
				}

				await signUp({
					phone,
					code,
					name,
					gender: gender as "male" | "female",
					birthYear: parseInt(birthYear),
				})
				router.replace("/")
				return true
			} else {
				// For login, proceed with login
				await logIn({ phone, code })
				router.replace("/")
				return true
			}
		} catch {
			// Error is already handled in the store, no need to handle it here
			return false
		}
	}

	const handleResendOtp = async () => {
		if (!phone) {
			Alert.toast({
				variant: "error",
				message: "Phone number not found",
			})
			return
		}

		try {
			clearError()
			await sendOtp({ phone, purpose })
			Alert.toast({
				variant: "success",
				message: "A new code has been sent to your phone",
			})
			setResendTimer(60) // Start 60-second timer
			otpInputRef.current?.reset() // Reset OTP input
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

	const handleBack = () => {
		router.back()
	}

	return (
		<KeyboardAwareScrollView
			contentContainerStyle={{ flexGrow: 1 }}
			keyboardShouldPersistTaps="handled"
			scrollEnabled={false}
			className="bg-white dark:bg-slate-900"
		>
			<View className="flex-1 justify-start px-4" style={{ paddingTop: insets.top }}>
				{/* Back button */}
				<TouchableOpacity
					onPress={handleBack}
					className="-ml-1.5 mb-6 h-12 flex-row items-center self-start"
					activeOpacity={0.8}
				>
					<Icon
						name="chevron-back"
						size={24}
						lightColor={colors.slate[800]}
						darkColor={colors.slate[200]}
					/>
					<Text className="ml-1 text-slate-800 dark:text-slate-200">Back</Text>
				</TouchableOpacity>

				<View className="mb-8">
					<Text className="mb-2 text-3xl font-semibold">Verify your account</Text>
					<Text variant="secondary">Enter the 6-digit code sent to {phone}</Text>
				</View>

				<OtpInput
					ref={otpInputRef}
					length={6}
					onComplete={handleVerifyOtp}
					autoFocus
					disabled={isLoading}
				/>

				<Button
					variant="outline"
					disabled={resendTimer > 0 || isLoading}
					onPress={handleResendOtp}
					className="mt-8"
				>
					{resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
				</Button>
			</View>
		</KeyboardAwareScrollView>
	)
}
