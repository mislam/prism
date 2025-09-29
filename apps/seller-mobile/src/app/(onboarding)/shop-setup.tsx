import React, { useState } from "react"

import { api, useAuthStore } from "@lalbag/auth/expo"
import { shopSchema } from "@lalbag/schemas"
import { Alert, Button, DistrictPicker, Text, TextInput } from "@lalbag/ui/expo"
import { useForm } from "@lalbag/utils/expo"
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
		<KeyboardAwareScrollView
			contentContainerStyle={{ flexGrow: 1 }}
			keyboardShouldPersistTaps="handled"
			className="bg-white dark:bg-slate-900"
		>
			<View
				className="flex-1 px-4"
				style={{ paddingTop: insets.top || 20, paddingBottom: insets.bottom || 20 }}
			>
				{/* Title */}
				<View className="mb-8 mt-4 items-center">
					<Text className="mb-2 text-2xl font-bold">Shop information</Text>
					<Text variant="secondary">
						Provide basic information about your shop to start selling on Lalbag Marketplace.
					</Text>
				</View>

				<View className="gap-6">
					<View>
						<Text className="mb-1 font-medium">Shop name</Text>
						<TextInput
							autoFocus
							placeholder="e.g., Dhaka Crafts"
							value={form.data.name}
							onChangeText={(value) => form.set("name", value)}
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
						<Text className="mb-1 font-medium">Description (optional)</Text>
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
						<Text className="mb-1 font-medium">Address</Text>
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
						<Text className="mb-1 font-medium">Contact Phone</Text>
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
				<View className="mt-8 flex-1 justify-end">
					<Button onPress={handleSubmit} disabled={isLoading}>
						{isLoading ? "Please wait..." : "Start Selling"}
					</Button>
				</View>
			</View>
		</KeyboardAwareScrollView>
	)
}
