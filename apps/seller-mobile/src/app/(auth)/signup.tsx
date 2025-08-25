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

import { router, useLocalSearchParams } from "expo-router"

import { useAuthStore, sendOtp } from "@/modules/auth"

import "@/styles/app.css"

type SignupStep = "name" | "birthYear" | "gender"

interface SignupData {
	name: string
	birthYear: number | null
	gender: "male" | "female" | null
}

export default function SignupScreen() {
	const { phone } = useLocalSearchParams<{ phone: string }>()
	const [currentStep, setCurrentStep] = useState<SignupStep>("name")
	const [signupData, setSignupData] = useState<SignupData>({
		name: "",
		birthYear: null,
		gender: null,
	})
	const { isLoading, error, clearError } = useAuthStore()

	const steps: SignupStep[] = ["name", "birthYear", "gender"]
	const currentStepIndex = steps.indexOf(currentStep)

	// Clear any previous errors when component mounts
	useEffect(() => {
		clearError()
	}, [clearError])

	const updateSignupData = (field: keyof SignupData, value: any) => {
		setSignupData((prev) => ({ ...prev, [field]: value }))
	}

	const handleNext = () => {
		if (currentStep === "name") {
			if (!signupData.name.trim()) {
				Alert.alert("Error", "Please enter your name")
				return
			}
			setCurrentStep("birthYear")
		} else if (currentStep === "birthYear") {
			if (!signupData.birthYear) {
				Alert.alert("Error", "Please enter your birth year")
				return
			}
			const currentYear = new Date().getFullYear()
			if (signupData.birthYear < 1900 || signupData.birthYear > currentYear) {
				Alert.alert("Error", "Please enter a valid birth year")
				return
			}
			setCurrentStep("gender")
		} else if (currentStep === "gender") {
			if (!signupData.gender) {
				Alert.alert("Error", "Please select your gender")
				return
			}
			handleSendOtp()
		}
	}

	const handleBack = () => {
		if (currentStep === "name") {
			router.back()
		} else {
			const prevStep = steps[currentStepIndex - 1]
			setCurrentStep(prevStep)
		}
	}

	const handleSendOtp = async () => {
		if (!phone) {
			Alert.alert("Error", "Phone number not found")
			return
		}

		try {
			clearError()
			await sendOtp({ phone, purpose: "signup" })
			// Navigate to OTP screen with signup purpose and data
			router.push({
				pathname: "/(auth)/otp",
				params: {
					phone,
					purpose: "signup",
					name: signupData.name,
					gender: signupData.gender!,
					birthYear: signupData.birthYear!.toString(),
				},
			})
		} catch {
			// Error is already handled in the store, no need to handle it here
		}
	}

	const renderProgressBar = () => {
		const progressPercentage = ((currentStepIndex + 1) / 3) * 100

		// Create progress bar segments to avoid dynamic inline styles
		const renderProgressSegments = () => {
			const segments = []
			for (let i = 0; i < 3; i++) {
				const isActive = i <= currentStepIndex
				segments.push(
					<View
						key={i}
						className={`h-2 flex-1 rounded-full ${isActive ? "bg-blue-600" : "bg-gray-200"}`}
					/>,
				)
			}
			return segments
		}

		return (
			<View className="mb-8">
				<View className="mb-2 flex-row justify-between">
					<Text className="text-sm font-medium text-gray-600">
						Step {currentStepIndex + 1} of 3
					</Text>
					<Text className="text-sm font-medium text-gray-600">
						{Math.round(progressPercentage)}%
					</Text>
				</View>
				<View className="flex-row space-x-1">{renderProgressSegments()}</View>
			</View>
		)
	}

	const renderStepContent = () => {
		switch (currentStep) {
			case "name":
				return (
					<View className="mb-6">
						<Text className="mb-2 font-medium text-gray-700">Full Name</Text>
						<TextInput
							className="rounded-lg border border-gray-300 px-4 py-3 text-lg"
							placeholder="Enter your full name"
							value={signupData.name}
							onChangeText={(text) => updateSignupData("name", text)}
							autoFocus
							returnKeyType="next"
						/>
					</View>
				)

			case "birthYear":
				return (
					<View className="mb-6">
						<Text className="mb-2 font-medium text-gray-700">Birth Year</Text>
						<TextInput
							className="rounded-lg border border-gray-300 px-4 py-3 text-lg"
							placeholder="YYYY"
							value={signupData.birthYear?.toString() || ""}
							onChangeText={(text) => {
								const year = parseInt(text)
								updateSignupData("birthYear", isNaN(year) ? null : year)
							}}
							keyboardType="numeric"
							maxLength={4}
							autoFocus
							returnKeyType="next"
						/>
						<Text className="mt-1 text-sm text-gray-500">Enter your birth year (e.g., 1990)</Text>
					</View>
				)

			case "gender":
				return (
					<View className="mb-6">
						<Text className="mb-4 font-medium text-gray-700">Gender</Text>
						<View className="space-y-3">
							<TouchableOpacity
								className={`rounded-lg border px-4 py-3 ${
									signupData.gender === "male"
										? "border-blue-600 bg-blue-50"
										: "border-gray-300 bg-white"
								}`}
								onPress={() => updateSignupData("gender", "male")}
								activeOpacity={0.8}
							>
								<Text
									className={`text-lg ${
										signupData.gender === "male" ? "font-semibold text-blue-600" : "text-gray-700"
									}`}
								>
									Male
								</Text>
							</TouchableOpacity>
							<TouchableOpacity
								className={`rounded-lg border px-4 py-3 ${
									signupData.gender === "female"
										? "border-blue-600 bg-blue-50"
										: "border-gray-300 bg-white"
								}`}
								onPress={() => updateSignupData("gender", "female")}
								activeOpacity={0.8}
							>
								<Text
									className={`text-lg ${
										signupData.gender === "female" ? "font-semibold text-blue-600" : "text-gray-700"
									}`}
								>
									Female
								</Text>
							</TouchableOpacity>
						</View>
					</View>
				)

			default:
				return null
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
						<TouchableOpacity onPress={handleBack} className="mb-6">
							<Text className="text-lg text-blue-600">← Back</Text>
						</TouchableOpacity>

						<View className="mb-8">
							<Text className="mb-2 text-3xl font-bold text-gray-900">Create Account</Text>
							<Text className="text-base text-gray-600">Complete your profile to get started</Text>
						</View>

						{renderProgressBar()}
						{renderStepContent()}

						{error && (
							<View className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
								<Text className="text-sm text-red-600">{error}</Text>
							</View>
						)}

						<TouchableOpacity
							className={`rounded-lg px-6 py-4 ${isLoading ? "bg-gray-400" : "bg-blue-600"}`}
							onPress={handleNext}
							disabled={isLoading}
							activeOpacity={0.8}
						>
							<Text className="text-center text-lg font-semibold text-white">
								{isLoading ? "Processing..." : currentStep === "gender" ? "Send OTP" : "Next"}
							</Text>
						</TouchableOpacity>
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</View>
	)
}
