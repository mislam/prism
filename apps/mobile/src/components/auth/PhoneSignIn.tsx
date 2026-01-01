import React, { useEffect, useRef } from "react"

import { sendOtp, useAuthStore } from "@myapp/auth/expo"
import { otpRequestSchema } from "@myapp/schemas"
import { Button, Text, TextInput } from "@myapp/ui/expo"
import { useForm } from "@myapp/utils/expo"

import { View } from "react-native"

import { router } from "expo-router"

export function PhoneSignIn() {
	const { isLoading } = useAuthStore()
	const phoneInputRef = useRef<any>(null)
	const form = useForm(otpRequestSchema, { purpose: "login" })

	// Programmatically auto-focus phone TextInput after component loads
	useEffect(() => {
		const timer = setTimeout(() => {
			phoneInputRef.current?.focus()
		}, 500)
		return () => clearTimeout(timer)
	}, [])

	const handleSendOtp = async () => {
		// Abort if validation fails
		if (!form.validate("phone")) return

		try {
			const { userExists } = await sendOtp(form.data)

			if (userExists) {
				// User exists, go to OTP screen
				router.push({
					pathname: "/(auth)/otp",
					params: { phone: form.data.phone, purpose: "login" },
				})
			} else {
				// User doesn't exist, go to signup
				router.push({
					pathname: "/(auth)/signup",
					params: { phone: form.data.phone },
				})
			}
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

	return (
		<View className="gap-4">
			<View>
				<Text className="mb-1 font-medium">Phone Number</Text>
				<TextInput
					ref={phoneInputRef}
					placeholder="9876543210"
					value={form.data.phone}
					onChangeText={(value) => form.set("phone", value)}
					onBlur={() => form.validate("phone")}
					keyboardType="number-pad"
					maxLength={10}
					variant={form.errors.phone ? "error" : undefined}
				/>
				{form.errors.phone && (
					<Text variant="error" className="mt-1 text-sm">
						{form.errors.phone}
					</Text>
				)}
				<Text variant="secondary" className="mt-2 text-sm">
					Enter your 10-digit U.S. phone number
				</Text>
			</View>

			<Button onPress={handleSendOtp} disabled={isLoading || form.data.phone.trim().length !== 10}>
				{isLoading ? "Please wait..." : "Continue"}
			</Button>
		</View>
	)
}
