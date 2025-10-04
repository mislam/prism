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
				className="border-b border-slate-100 p-4 dark:border-slate-800"
				style={{ paddingTop: insets.top || 20 }}
			>
				{/* Header Row with Back Button and Title */}
				<View className="flex-row items-center justify-center">
					<BackButton onPress={handleBack} className="absolute left-0" />
					{/* Title */}
					<Text className="text-xl font-semibold">Add Product</Text>
				</View>
			</View>

			{/* Product Form */}
			<ProductForm mode="create" />
		</View>
	)
}
