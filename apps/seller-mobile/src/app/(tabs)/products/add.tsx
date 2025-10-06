import React from "react"

import { BackButton, Text } from "@lalbag/ui/expo"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { View } from "react-native"

import { router } from "expo-router"

import ProductForm from "@/components/ProductForm"

export default function AddProductScreen() {
	const insets = useSafeAreaInsets()

	const handleBack = () => {
		router.back()
	}

	return (
		<View className="flex-1 bg-white dark:bg-slate-900">
			{/* Fixed Header */}
			<View
				className="border-b border-slate-100 px-4 pb-3 dark:border-slate-800"
				style={{ paddingTop: insets.top + 8 }}
			>
				<View className="flex-row items-center justify-center">
					{/* Title */}
					<Text className="text-lg font-semibold">Add Product</Text>
					{/* Back Button */}
					<BackButton onPress={handleBack} className="absolute left-0" />
				</View>
			</View>

			{/* Product Form */}
			<ProductForm mode="create" />
		</View>
	)
}
