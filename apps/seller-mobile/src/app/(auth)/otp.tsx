import React, { useEffect, useRef, useState } from "react"

import { logIn, sendOtp, signUp, useAuthStore } from "@lalbag/auth/expo"
import { Alert, Button, colors, Icon, OtpInput, Text } from "@lalbag/ui/expo"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { TouchableOpacity, View } from "react-native"

import { router, useLocalSearchParams } from "expo-router"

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
				Alert.toast({
					variant: "success",
					showIcon: true,
					message: "Phone verified. Welcome aboard!",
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
			keyboardShouldPersistTaps="always" // prevent keyboard dismissal when tapped outside input fields
			scrollEnabled={false}
			className="bg-white dark:bg-slate-900"
		>
			<View
				className="flex-1 px-4"
				style={{ paddingTop: insets.top || 20, paddingBottom: insets.bottom || 20 }}
			>
				{/* Back button */}
				<TouchableOpacity
					onPress={handleBack}
					className="-ml-1.5 mb-4 h-12 flex-row items-center self-start"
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
					<Text className="mb-2 text-3xl font-semibold">Verify your phone</Text>
					<Text variant="secondary">
						We sent a 6-digit OTP code to your phone via SMS. Enter it below to verify your account.
					</Text>
				</View>

				<OtpInput
					ref={otpInputRef}
					length={6}
					onComplete={handleVerifyOtp}
					autoFocus
					disabled={isLoading}
				/>

				<View className="mt-8 flex-1 justify-end">
					<Button
						variant="outline"
						disabled={resendTimer > 0 || isLoading}
						onPress={handleResendOtp}
					>
						{resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
					</Button>
				</View>
			</View>
		</KeyboardAwareScrollView>
	)
}
