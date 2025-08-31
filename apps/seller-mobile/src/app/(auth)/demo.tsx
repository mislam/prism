import React, { useState, useRef } from "react"

import colors from "tailwindcss/colors"

import { ScrollView, View } from "react-native"

import { router } from "expo-router"

import { Button, Text, TextInput, Icon, Svg, OtpInput, type OtpInputRef } from "@/components/ui"
import { logger } from "@/utils/logger"

export default function DemoScreen() {
	const buttonVariants = ["default", "outline", "danger"] as const
	const [textInputValue, setTextInputValue] = useState("")
	const [textInputVariant, setTextInputVariant] = useState<
		"default" | "error" | "success" | "warning"
	>("default")

	// OTP demo state
	const [isLoading, setIsLoading] = useState(false)
	const otpInputRef = useRef<OtpInputRef>(null)

	const handleOtpComplete = async (otp: string) => {
		setIsLoading(true)

		try {
			// Simulate API call
			await new Promise((resolve) => setTimeout(resolve, 1000))

			// Simulate success/failure
			if (otp === "123456") {
				logger.debug("OTP verified successfully!")
				return true // Success
			} else {
				logger.debug("Invalid OTP. Please try again.")
				return false // Error
			}
		} catch (error) {
			logger.debug("Something went wrong. Please try again.", { error })
			return false // Error
		} finally {
			setIsLoading(false)
		}
	}

	const handleOtpClear = () => {
		otpInputRef.current?.reset()
	}

	return (
		<>
			<View className="bg-white p-4 pt-16 dark:bg-slate-900">
				<Button variant="outline" onPress={() => router.back()}>
					Back to Login
				</Button>
			</View>
			<ScrollView className="flex-1 bg-white dark:bg-slate-900">
				<View className="mb-80 p-5">
					<Text className="mb-5 text-4xl font-bold">UI Components Demo</Text>

					{/* Text Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">Text Component</Text>
						<Text className="mb-4 text-slate-700 dark:text-slate-300">
							All text variants meet <Text className="font-bold">WCAG AAA</Text> accessibility
							standards with proper contrast ratios.
						</Text>

						<Text className="mb-2 text-4xl font-bold">Heading 1 (36px, Bold)</Text>
						<Text className="mb-2 text-3xl font-bold">Heading 2 (30px, Bold)</Text>
						<Text className="mb-2 text-2xl font-semibold">Heading 3 (24px, Semibold)</Text>
						<Text className="mb-2">
							Default text (16px, Normal) - Main content and descriptions
						</Text>
						<Text className="mb-2 text-sm font-medium">
							Small text (14px, Medium) - Form labels and interactive elements
						</Text>
					</View>

					{/* Divider */}
					<View className="mb-8 h-px bg-slate-200 dark:bg-slate-700" />

					{/* Icon Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">Icon Component (Ionicons)</Text>

						{/* Icon Sizes */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Size (default color)</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Set icons size with default color for automatic light/dark color scheme handling.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Icon name="person" size={16} />
									<Text className="mt-2 text-xs">person</Text>
									<Text className="text-xs">size: 16</Text>
								</View>
								<View className="items-center">
									<Icon name="settings" />
									<Text className="mt-2 text-xs">settings</Text>
									<Text className="text-xs">default: 24</Text>
								</View>
								<View className="items-center">
									<Icon name="heart" size={32} />
									<Text className="mt-2 text-xs">heart</Text>
									<Text className="text-xs">size: 32</Text>
								</View>
								<View className="items-center">
									<Icon name="star" size={48} />
									<Text className="mt-2 text-xs">star</Text>
									<Text className="text-xs">size: 48</Text>
								</View>
							</View>
						</View>

						{/* Icon Colors */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Single Color</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Use a single custom color for both light/dark modes.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Icon name="checkmark" size={32} color={colors.green[500]} />
									<Text className="mt-2 text-sm font-medium">green-500</Text>
								</View>
								<View className="items-center">
									<Icon name="close" size={32} color={colors.red[500]} />
									<Text className="mt-2 text-sm font-medium">red-500</Text>
								</View>
								<View className="items-center">
									<Icon name="warning" size={32} color={colors.yellow[500]} />
									<Text className="mt-2 text-sm font-medium">yellow-500</Text>
								</View>
								<View className="items-center">
									<Icon name="information" size={32} color={colors.blue[500]} />
									<Text className="mt-2 text-sm font-medium">blue-500</Text>
								</View>
							</View>
						</View>

						{/* Theme-Aware Icons */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Theme-Aware Colors</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Use two custom colors for automatic switch between light/dark modes.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Icon
										name="home"
										size={32}
										lightColor={colors.indigo[600]}
										darkColor={colors.indigo[400]}
									/>
									<Text className="mt-2 text-sm font-medium">home</Text>
									<Text className="text-sm font-medium">☀️ indigo-600</Text>
									<Text className="text-sm font-medium">🌙 indigo-400</Text>
								</View>
								<View className="items-center">
									<Icon
										name="person"
										size={32}
										lightColor={colors.emerald[500]}
										darkColor={colors.pink[500]}
									/>
									<Text className="mt-2 text-sm font-medium">person</Text>
									<Text className="text-sm font-medium">☀ emerald-500</Text>
									<Text className="text-sm font-medium">🌙 pink-500</Text>
								</View>
								<View className="items-center">
									<Icon
										name="settings"
										size={32}
										lightColor={colors.blue[500]}
										darkColor={colors.purple[500]}
									/>
									<Text className="mt-2 text-sm font-medium">settings</Text>
									<Text className="text-sm font-medium">☀ blue-500</Text>
									<Text className="text-sm font-medium">🌙 purple-500</Text>
								</View>
							</View>
						</View>
					</View>

					{/* Divider */}
					<View className="mb-8 h-px bg-slate-200 dark:bg-slate-700" />

					{/* SVG Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">SVG Component</Text>

						{/* SVG Sizes */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Size (default color)</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Set SVG dimensions with default color for automatic light/dark color scheme
								handling.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Svg name="male" width={24} height={24} />
									<Text className="mt-2 text-xs">male</Text>
									<Text className="text-xs">24x24</Text>
								</View>
								<View className="items-center">
									<Svg name="female" width={32} height={32} />
									<Text className="mt-2 text-xs">female</Text>
									<Text className="text-xs">32x32</Text>
								</View>
								<View className="items-center">
									<Svg name="logo" width={96} height={32} />
									<Text className="mt-2 text-xs">logo</Text>
									<Text className="text-xs">96x32</Text>
								</View>
							</View>
						</View>

						{/* SVG Colors */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Single Color</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Use a single custom color for both light/dark modes.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Svg name="male" width={32} height={32} color={colors.blue[500]} />
									<Text className="mt-2 text-sm font-medium">blue-500</Text>
								</View>
								<View className="items-center">
									<Svg name="female" width={32} height={32} color={colors.pink[500]} />
									<Text className="mt-2 text-sm font-medium">pink-500</Text>
								</View>
								<View className="items-center">
									<Svg name="logo" width={96} height={32} color={colors.yellow[500]} />
									<Text className="mt-2 text-sm font-medium">yellow-500</Text>
								</View>
							</View>
						</View>

						{/* Theme-Aware SVGs */}
						<View className="mb-6">
							<Text className="mb-2 text-2xl font-semibold">Theme-Aware Colors</Text>
							<Text className="mb-4 text-slate-700 dark:text-slate-300">
								Use two custom colors for automatic switch between light/dark modes.
							</Text>
							<View className="flex-row flex-wrap gap-8">
								<View className="items-center">
									<Svg
										name="male"
										width={32}
										height={32}
										lightColor={colors.indigo[600]}
										darkColor={colors.indigo[400]}
									/>
									<Text className="mt-2 text-sm font-medium">male</Text>
									<Text className="text-sm font-medium">☀️ indigo-600</Text>
									<Text className="text-sm font-medium">🌙 indigo-400</Text>
								</View>
								<View className="items-center">
									<Svg
										name="female"
										width={32}
										height={32}
										lightColor={colors.emerald[500]}
										darkColor={colors.pink[500]}
									/>
									<Text className="mt-2 text-sm font-medium">female</Text>
									<Text className="text-sm font-medium">☀ emerald-500</Text>
									<Text className="text-sm font-medium">🌙 pink-500</Text>
								</View>
								<View className="items-center">
									<Svg
										name="logo"
										width={96}
										height={32}
										lightColor={colors.blue[500]}
										darkColor={colors.purple[500]}
									/>
									<Text className="mt-2 text-sm font-medium">logo</Text>
									<Text className="text-sm font-medium">☀ blue-500</Text>
									<Text className="text-sm font-medium">🌙 purple-500</Text>
								</View>
							</View>
						</View>
					</View>

					{/* Divider */}
					<View className="mb-8 h-px bg-slate-200 dark:bg-slate-700" />

					{/* Button Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">Button Component</Text>

						{/* Variants */}
						<View className="mb-6">
							<Text className="mb-3 text-2xl font-semibold">Variants and States</Text>
							{buttonVariants.map((variant) => (
								<View key={variant} className="mb-2">
									<Button variant={variant} className="mb-2">
										{variant.charAt(0).toUpperCase() + variant.slice(1)} Button
									</Button>
									<Button variant={variant} disabled className="mb-2">
										Disabled {variant.charAt(0).toUpperCase() + variant.slice(1)} Button
									</Button>
								</View>
							))}
						</View>
					</View>

					{/* Divider */}
					<View className="mb-8 h-px bg-slate-200 dark:bg-slate-700" />

					{/* TextInput Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">TextInput Component</Text>

						{/* Variants */}
						<View className="mb-6">
							<Text className="mb-3 text-2xl font-semibold">Variants</Text>
							<TextInput placeholder="Default variant" className="mb-2" />
							<TextInput placeholder="Error variant" variant="error" className="mb-2" />
							<TextInput placeholder="Success variant" variant="success" className="mb-2" />
							<TextInput placeholder="Warning variant" variant="warning" className="mb-2" />
						</View>

						{/* Interactive Demo */}
						<View className="mb-6">
							<Text className="mb-3 text-2xl font-semibold">Interactive Demo</Text>
							<Text className="mb-3">Click buttons to change the input variant below</Text>
							<View className="mb-3 gap-2">
								<View className="flex-row gap-2">
									<Button
										variant="outline"
										onPress={() => setTextInputVariant("default")}
										className="flex-1"
									>
										Default
									</Button>
									<Button
										variant="outline"
										onPress={() => setTextInputVariant("error")}
										className="flex-1"
									>
										Error
									</Button>
								</View>
								<View className="flex-row gap-2">
									<Button
										variant="outline"
										onPress={() => setTextInputVariant("success")}
										className="flex-1"
									>
										Success
									</Button>
									<Button
										variant="outline"
										onPress={() => setTextInputVariant("warning")}
										className="flex-1"
									>
										Warning
									</Button>
								</View>
							</View>
							<TextInput
								placeholder="Interactive input - try changing variants above"
								variant={textInputVariant}
								value={textInputValue}
								onChangeText={setTextInputValue}
								className="mb-2"
							/>
							<Text>Current variant: {textInputVariant}</Text>
						</View>
					</View>

					{/* Divider */}
					<View className="mb-8 h-px bg-slate-200 dark:bg-slate-700" />

					{/* OTP Input Component Section */}
					<View className="mb-8">
						<Text className="mb-4 text-3xl font-bold">OTP Input Component</Text>
						<Text className="mb-4 text-slate-700 dark:text-slate-300">
							A high-performance 6-digit OTP input component with automatic focus management and
							theme support.
						</Text>

						{/* Interactive Demo */}
						<View className="mb-6">
							<Text className="mb-3 text-2xl font-semibold">Interactive Demo</Text>
							<Text className="mb-3">
								Enter any 6-digit code. Use &quot;123456&quot; for success, any other code for
								error.
							</Text>

							<OtpInput
								ref={otpInputRef}
								onComplete={handleOtpComplete}
								disabled={isLoading}
								autoFocus
								className="mb-4"
							/>

							<View className="gap-2">
								<Button
									onPress={handleOtpClear}
									variant="outline"
									disabled={isLoading}
									className="w-full"
								>
									{isLoading ? "Verifying OTP..." : "Clear OTP"}
								</Button>
							</View>
						</View>

						{/* Features */}
						<View className="mb-6">
							<Text className="mb-3 text-2xl font-semibold">Key Features</Text>
							<View className="gap-2">
								<Text className="text-slate-700 dark:text-slate-300">
									• Automatic success/error styling based on API response
								</Text>
								<Text className="text-slate-700 dark:text-slate-300">
									• Auto-clear and refocus on error
								</Text>
								<Text className="mb-2 text-slate-700 dark:text-slate-300">
									• Programmatic reset via ref
								</Text>
							</View>
						</View>
					</View>
				</View>
			</ScrollView>
		</>
	)
}
