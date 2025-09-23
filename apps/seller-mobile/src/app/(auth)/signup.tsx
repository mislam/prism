import React, { useEffect, useRef, useState } from "react"

import { sendOtp, useAuthStore } from "@lalbag/auth/expo"
import { isValid, validationError } from "@lalbag/types"
import {
	Alert,
	Button,
	colors,
	Icon,
	Picker,
	type PickerItem,
	type PickerRef,
	Svg,
	Text,
	TextInput,
} from "@lalbag/ui/expo"
import { capitalizeWords } from "@lalbag/utils/shared"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { TouchableOpacity, View } from "react-native"

import { router, useLocalSearchParams } from "expo-router"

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
	const { isLoading, clearError } = useAuthStore()
	const pickerRef = useRef<PickerRef>(null)
	const insets = useSafeAreaInsets()

	// Generate birth year options (1900 to current year - 13)
	const birthYearOptions: PickerItem[] = (() => {
		const currentYear = new Date().getFullYear()
		const maxBirthYear = currentYear - 13 // Must be at least 13 years old
		const years: PickerItem[] = []

		// Generate years from max birth year down to 1900
		for (let year = maxBirthYear; year >= 1900; year--) {
			years.push({
				label: year.toString(),
				value: year,
			})
		}

		return years
	})()

	const steps: SignupStep[] = ["name", "birthYear", "gender"]
	const currentStepIndex = steps.indexOf(currentStep)

	// Step validation helper
	const isCurrentStepValid = () => {
		switch (currentStep) {
			case "name":
				return isValid("userName", signupData.name)
			case "birthYear":
				return signupData.birthYear !== null
			case "gender":
				return signupData.gender !== null
			default:
				return false
		}
	}

	// Auto-open picker when step changes to birthYear
	useEffect(() => {
		if (currentStep === "birthYear") {
			// Small delay to ensure the component is rendered
			const timer = setTimeout(() => {
				pickerRef.current?.open()
			}, 100)
			return () => clearTimeout(timer)
		}
	}, [currentStep])

	const updateSignupData = (field: keyof SignupData, value: any) => {
		setSignupData((prev) => ({ ...prev, [field]: value }))
	}

	const handleNext = () => {
		if (currentStep === "name") {
			if (!isValid("userName", signupData.name)) {
				Alert.toast({
					variant: "error",
					message: validationError("userName", signupData.name),
				})
				return
			}
			setCurrentStep("birthYear")
		} else if (currentStep === "birthYear") {
			if (!signupData.birthYear) {
				Alert.toast({
					variant: "error",
					message: "Please select your birth year",
				})
				return
			}
			setCurrentStep("gender")
		} else if (currentStep === "gender") {
			if (!signupData.gender) {
				Alert.toast({
					variant: "error",
					message: "Please select your gender",
				})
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
			Alert.toast({
				variant: "error",
				message: "Phone number not found",
			})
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
						className={`h-2 flex-1 rounded-full ${isActive ? "bg-indigo-500 dark:bg-indigo-500" : "bg-slate-200 dark:bg-slate-700"}`}
					/>,
				)
			}
			return segments
		}

		return (
			<View className="mb-8">
				<View className="mb-2 flex-row justify-between">
					<Text className="text-sm font-medium">Step {currentStepIndex + 1} of 3</Text>
					<Text className="text-sm font-medium">{Math.round(progressPercentage)}%</Text>
				</View>
				<View className="flex-row gap-1">{renderProgressSegments()}</View>
			</View>
		)
	}

	const renderStepContent = () => {
		switch (currentStep) {
			case "name":
				return (
					<View className="mb-8">
						<Text className="mb-2 font-medium">What&apos;s your full name?</Text>
						<TextInput
							autoFocus
							placeholder="Enter your full name in English"
							value={signupData.name}
							onChangeText={(text) => updateSignupData("name", capitalizeWords(text))}
							returnKeyType="next"
							submitBehavior="submit"
							onSubmitEditing={isCurrentStepValid() ? handleNext : undefined}
						/>
						<Text variant="secondary" className="mt-2 text-sm">
							Please enter your full name in English letters only
						</Text>
					</View>
				)

			case "birthYear":
				return (
					<View>
						<Text className="mb-2 font-medium">What&apos;s your birth year?</Text>
						<Picker
							ref={pickerRef}
							items={birthYearOptions}
							selectedValue={signupData.birthYear ?? undefined}
							onValueChange={(value) => updateSignupData("birthYear", value)}
							placeholder="Select your birth year"
							modalTitle="Select your birth year"
							itemAlignment="center"
						/>
						<Text variant="secondary" className="mt-2 text-sm">
							You must be at least 13 years old
						</Text>
					</View>
				)

			case "gender":
				return (
					<View>
						<Text className="mb-2 font-medium">What&apos;s your gender?</Text>
						<View className="flex-row gap-4">
							{[
								{ value: "male", label: "Male", icon: "male" },
								{ value: "female", label: "Female", icon: "female" },
							].map(({ value, label, icon }) => (
								<View key={value} className="flex-1">
									<TouchableOpacity
										className={`w-full items-center justify-center rounded-lg border-2 py-4 ${
											signupData.gender === value
												? "border-indigo-600 bg-indigo-200/50 dark:border-indigo-500 dark:bg-indigo-900/50"
												: "border-slate-200 dark:border-slate-700"
										}`}
										onPress={() => updateSignupData("gender", value)}
										activeOpacity={1}
									>
										<Svg
											name={icon as "male" | "female"}
											width={28}
											height={28}
											lightColor={
												signupData.gender === value ? colors.indigo[600] : colors.slate[500]
											}
											darkColor={
												signupData.gender === value ? colors.indigo[400] : colors.slate[400]
											}
										/>
										<Text
											className={`mt-2 ${
												signupData.gender === value
													? "text-indigo-800 dark:text-indigo-200"
													: "text-slate-800 dark:text-slate-200"
											}`}
										>
											{label}
										</Text>
									</TouchableOpacity>
								</View>
							))}
						</View>
						<Text variant="secondary" className="mt-2 text-sm">
							This helps us personalize your experience
						</Text>
					</View>
				)

			default:
				return null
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
					<Text className="mb-2 text-3xl font-semibold">Create your account</Text>
					<Text variant="secondary">Complete your profile to get started</Text>
				</View>

				{renderProgressBar()}
				{renderStepContent()}

				<View className={`flex-1 ${currentStep !== "name" ? "justify-end" : ""}`}>
					<Button disabled={isLoading || !isCurrentStepValid()} onPress={handleNext}>
						{isLoading ? "Please wait..." : "Next"}
					</Button>
				</View>
			</View>
		</KeyboardAwareScrollView>
	)
}
