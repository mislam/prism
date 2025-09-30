import React from "react"

import { Text } from "@lalbag/ui/expo"

import { View } from "react-native"

export default function AddProductScreen() {
	return (
		<View className="flex-1 items-center justify-center bg-white px-4 dark:bg-slate-900">
			<Text className="mb-4 text-2xl font-bold text-gray-900">Add Product</Text>
			<Text className="text-center text-gray-600">Add new product form will be here</Text>
		</View>
	)
}
