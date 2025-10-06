import React from "react"

import { api } from "@lalbag/auth/expo"
import { Alert, BackButton, colors, Icon, Text } from "@lalbag/ui/expo"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { ActionSheetIOS, Alert as RNAlert, TouchableOpacity, View } from "react-native"

import { router, useLocalSearchParams } from "expo-router"

import ProductForm from "@/components/ProductForm"

export default function EditProductScreen() {
	const { id } = useLocalSearchParams<{ id: string }>()
	const insets = useSafeAreaInsets()

	const handleBack = () => {
		router.back()
	}

	const handleDelete = async () => {
		try {
			await api.delete(`~/products/${id}`)
			Alert.toast({
				variant: "success",
				message: "Product deleted successfully",
			})
			router.replace("/(tabs)/products")
		} catch (error: any) {
			Alert.toast({
				variant: "error",
				message: error.response?.data?.error || "Failed to delete product",
			})
		}
	}

	const showActionSheet = () => {
		ActionSheetIOS.showActionSheetWithOptions(
			{
				options: ["Cancel", "Delete Product"],
				destructiveButtonIndex: 1,
				cancelButtonIndex: 0,
			},
			(buttonIndex) => {
				if (buttonIndex === 1) {
					// Delete button pressed
					RNAlert.alert(
						"Delete Product",
						"Are you sure you want to delete this product? This action cannot be undone.",
						[
							{
								text: "Cancel",
								style: "cancel",
							},
							{
								text: "Delete",
								style: "destructive",
								onPress: handleDelete,
							},
						],
					)
				}
			},
		)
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
					<Text className="text-lg font-semibold">Edit Product</Text>
					{/* Menu Button */}
					<TouchableOpacity
						onPress={showActionSheet}
						className="absolute right-0 h-8 w-8 items-center justify-center"
						activeOpacity={0.8}
					>
						<Icon
							name="ellipsis-horizontal"
							size={20}
							lightColor={colors.slate[800]}
							darkColor={colors.slate[200]}
						/>
					</TouchableOpacity>
					{/* Back Button */}
					<BackButton onPress={handleBack} className="absolute left-0" />
				</View>
			</View>

			{/* Product Form */}
			<ProductForm mode="edit" productId={id} />
		</View>
	)
}
