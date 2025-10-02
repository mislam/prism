import React, { useState } from "react"

import { api, useAuthStore } from "@lalbag/auth/expo"
import { shopSchema } from "@lalbag/schemas"
import { Alert, Button, DistrictPicker, Text, TextInput } from "@lalbag/ui/expo"
import { useForm } from "@lalbag/utils/expo"
import { capitalizeWords } from "@lalbag/utils/shared"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { View } from "react-native"

import { router } from "expo-router"

export default function ShopSetupScreen() {
	const [isLoading, setIsLoading] = useState(false)
	const insets = useSafeAreaInsets()

	// Dead simple form - just the schema!
	const form = useForm(shopSchema)

	const handleSubmit = async () => {
		// Magic validation - just one line!
		if (!form.validate()) {
			Alert.toast({
				variant: "error",
				message: "Some information needs your attention. Please review and try again.",
			})
			return
		}

		setIsLoading(true)
		try {
			// Call shop creation API with form data
			await api.post("~/shop", form.data)

			// Update seller status in store
			useAuthStore.setState({ isSeller: true })

			Alert.toast({
				variant: "success",
				showIcon: true,
				message: "Congratulations! Your shop is now live and ready to start selling.",
			})

			// Navigate to main app
			router.replace("/(tabs)")
		} catch (error: any) {
			Alert.toast({
				variant: "error",
				message: error.response?.data?.error || "Failed to create shop. Please try again.",
			})
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<View className="flex-1 bg-white dark:bg-slate-900">
			{/* Fixed Header */}
			<View
				className="border-b border-slate-100 p-4 dark:border-slate-800"
				style={{ paddingTop: insets.top || 20 }}
			>
				<View className="items-center">
					<Text className="text-xl font-semibold">Shop information</Text>
					<Text variant="secondary" className="mt-1 text-sm">
						Provide basic information about your business
					</Text>
				</View>
			</View>

			{/* Scrollable Content */}
			<KeyboardAwareScrollView
				contentContainerStyle={{ flexGrow: 1 }}
				keyboardShouldPersistTaps="handled"
			>
				<View className="flex-1 p-4" style={{ paddingBottom: insets.bottom || 20 }}>
					<View className="flex-1 gap-6">
						<View>
							<Text variant="secondary" className="mb-1 text-sm font-medium">
								Shop name in English or বাংলা
							</Text>
							<TextInput
								autoFocus
								placeholder="e.g., মায়াবী ফ্যাশন"
								value={form.data.name}
								onChangeText={(text) => form.set("name", capitalizeWords(text))}
								onBlur={() => form.validate("name")}
								variant={form.errors.name ? "error" : undefined}
							/>
							{form.errors.name && (
								<Text variant="error" className="mt-1 text-sm">
									{form.errors.name}
								</Text>
							)}
						</View>

						<View>
							<Text variant="secondary" className="mb-1 text-sm font-medium">
								Description (optional)
							</Text>
							<TextInput
								placeholder="Tell customers about your shop..."
								value={form.data.description}
								onChangeText={(value) => form.set("description", value)}
								onBlur={() => form.validate("description")}
								variant={form.errors.description ? "error" : undefined}
							/>
							{form.errors.description && (
								<Text variant="error" className="mt-1 text-sm">
									{form.errors.description}
								</Text>
							)}
						</View>

						<View>
							<DistrictPicker
								selectedDistrict={form.data.district}
								selectedThana={form.data.thana}
								onDistrictChange={(value) => {
									form.set("district", value)
								}}
								onThanaChange={(value) => {
									form.set("thana", value)
								}}
								districtError={form.errors.district}
								thanaError={form.errors.thana}
							/>
						</View>

						<View>
							<Text variant="secondary" className="mb-1 text-sm font-medium">
								Address
							</Text>
							<TextInput
								placeholder="Street address, building, etc."
								value={form.data.address}
								onChangeText={(value) => form.set("address", value)}
								onBlur={() => form.validate("address")}
								variant={form.errors.address ? "error" : undefined}
							/>
							{form.errors.address && (
								<Text variant="error" className="mt-1 text-sm">
									{form.errors.address}
								</Text>
							)}
						</View>

						<View>
							<Text variant="secondary" className="mb-1 text-sm font-medium">
								Contact Phone
							</Text>
							<TextInput
								placeholder="e.g., 01712345678"
								value={form.data.phone}
								onChangeText={(value) => form.set("phone", value)}
								onBlur={() => form.validate("phone")}
								keyboardType="number-pad"
								maxLength={11}
								variant={form.errors.phone ? "error" : undefined}
							/>
							{form.errors.phone && (
								<Text variant="error" className="mt-1 text-sm">
									{form.errors.phone}
								</Text>
							)}
						</View>
					</View>

					{/* Submit Button */}
					<View className="my-8 flex-1 justify-end">
						<Button onPress={handleSubmit} disabled={isLoading}>
							{isLoading ? "Please wait..." : "Start Selling"}
						</Button>
					</View>
				</View>
			</KeyboardAwareScrollView>
		</View>
	)
}
