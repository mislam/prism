import React, { useCallback, useEffect, useState } from "react"

import { api } from "@lalbag/auth/expo"
import { createProductSchema } from "@lalbag/schemas"
import { Alert, Button, Picker, Text, TextInput, Toggle } from "@lalbag/ui/expo"
import { useForm } from "@lalbag/utils/expo"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Alert as RNAlert, View } from "react-native"

import { router } from "expo-router"

// Shared categories
export const CATEGORIES = [
	{ label: "Clothing", value: "Clothing" },
	{ label: "Electronics", value: "Electronics" },
	{ label: "Home & Garden", value: "Home & Garden" },
	{ label: "Beauty", value: "Beauty" },
	{ label: "Sports & Outdoors", value: "Sports & Outdoors" },
	{ label: "Books & Media", value: "Books & Media" },
	{ label: "Toys & Games", value: "Toys & Games" },
	{ label: "Automotive", value: "Automotive" },
	{ label: "Food & Beverages", value: "Food & Beverages" },
	{ label: "Other", value: "Other" },
]

interface Product {
	id: string
	name: string
	description: string
	price: number
	category: string
	stock: number
	images: string[]
	status: "draft" | "pending_review" | "active" | "rejected" | "inactive"
	createdAt: string
	updatedAt: string
}

interface ProductFormProps {
	mode: "create" | "edit"
	productId?: string
}

export default function ProductForm({ mode, productId }: ProductFormProps) {
	const insets = useSafeAreaInsets()
	const [product, setProduct] = useState<Product | null>(null)
	const [loading, setLoading] = useState(mode === "edit")
	const [isSaving, setIsSaving] = useState(false)

	// Form with validation - initialize with empty values for create mode
	const form = useForm(createProductSchema, {
		name: "",
		description: "",
		price: 0,
		category: "",
		stock: 0,
		images: [],
	})

	// Load product data for edit mode
	const loadProduct = useCallback(async () => {
		if (!productId) return

		try {
			setLoading(true)
			const response = await api.get<{ product: Product }>(`~/products/${productId}`)
			const productData = response.data.product
			setProduct(productData)
		} catch (error: any) {
			Alert.toast({
				variant: "error",
				message: error.response?.data?.error || "Failed to load product",
			})
			router.replace("/(tabs)/products")
		} finally {
			setLoading(false)
		}
	}, [productId])

	useEffect(() => {
		if (mode === "edit" && productId) {
			loadProduct()
		}
	}, [mode, productId, loadProduct])

	// Populate form when product data is loaded
	useEffect(() => {
		if (product && mode === "edit") {
			// Set each field individually
			form.set("name", product.name)
			form.set("description", product.description)
			form.set("price", product.price)
			form.set("category", product.category)
			form.set("stock", product.stock)
			form.set("images", product.images || [])
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [product, mode]) // Intentionally excluding 'form' to prevent infinite re-renders

	const handleSubmit = async () => {
		// Validate form
		if (!form.validate()) {
			Alert.toast({
				variant: "error",
				message: "Please fix the errors and try again.",
			})
			return
		}

		setIsSaving(true)
		try {
			if (mode === "create") {
				// Create product
				await api.post("~/products", form.data)
				Alert.toast({
					variant: "success",
					message: "Product saved as draft!",
				})
				router.replace("/(tabs)/products")
			} else {
				// Update product
				const updateData: any = { ...form.data }
				// Include status if product exists
				if (product?.status) {
					updateData.status = product.status
				}

				await api.put(`~/products/${productId}`, updateData)
				Alert.toast({
					variant: "success",
					message: "Changes saved!",
				})
				router.replace("/(tabs)/products")
			}
		} catch (error: any) {
			Alert.toast({
				variant: "error",
				message: error.response?.data?.error || "Failed to save changes",
			})
		} finally {
			setIsSaving(false)
		}
	}

	const handleDelete = async () => {
		if (!productId || !product) return

		// Show confirmation dialog
		RNAlert.alert(
			"Delete Product",
			`Are you sure you want to delete this product? This action cannot be undone.`,
			[
				{
					text: "Cancel",
					style: "cancel",
				},
				{
					text: "Delete",
					style: "destructive",
					onPress: async () => {
						try {
							await api.delete(`~/products/${productId}`)
							router.replace("/(tabs)/products")
						} catch (error: any) {
							Alert.toast({
								variant: "error",
								message: error.response?.data?.error || "Failed to delete product",
							})
						}
					},
				},
			],
		)
	}

	const handleSubmitForReview = async () => {
		// Validate form first
		if (!form.validate()) {
			Alert.toast({
				variant: "error",
				message: "Please fix the errors and try again.",
			})
			return
		}

		// Show confirmation dialog
		RNAlert.alert("Submit for Review", `Are you sure you want to submit this product for review?`, [
			{
				text: "Cancel",
				style: "cancel",
			},
			{
				text: "Submit",
				onPress: async () => {
					try {
						if (mode === "create") {
							// Create product and submit for review
							const response = await api.post("~/products", form.data)
							const newProduct = response.data.product
							await api.post(`~/products/${newProduct.id}/submit-review`)

							Alert.toast({
								variant: "success",
								message: "Product created and submitted for review!",
							})
							router.replace("/(tabs)/products")
						} else {
							// Edit mode - save changes and submit for review
							if (!productId || !product) return

							const updateData: any = { ...form.data }
							updateData.status = product.status

							await api.put(`~/products/${productId}`, updateData)
							await api.post(`~/products/${productId}/submit-review`)

							Alert.toast({
								variant: "success",
								message: "Product submitted for review successfully!",
							})
							router.replace("/(tabs)/products")
						}
					} catch (error: any) {
						Alert.toast({
							variant: "error",
							message: error.response?.data?.error || "Failed to submit product for review",
						})
					}
				},
			},
		])
	}

	// Simplified - no complex status rules
	const isDisabled = isSaving

	// Simplified submit for review button
	const renderSubmitForReviewButton = () => {
		// Always show for create mode, or for edit mode with draft products
		if (mode === "create" || (mode === "edit" && product?.status === "draft")) {
			return (
				<Button onPress={handleSubmitForReview} disabled={isDisabled} className="w-full">
					Submit for Review
				</Button>
			)
		}

		return null
	}

	// Simplified - no complex change tracking

	// Loading state
	if (loading) {
		return (
			<View className="flex-1 bg-white dark:bg-slate-900">
				<View
					className="flex-1 items-center justify-center px-4"
					style={{ paddingTop: insets.top || 20, paddingBottom: insets.bottom || 20 }}
				>
					<Text>Loading product...</Text>
				</View>
			</View>
		)
	}

	return (
		<KeyboardAwareScrollView
			contentContainerStyle={{ flexGrow: 1 }}
			keyboardShouldPersistTaps="handled"
		>
			<View className="flex-1 p-4">
				{/* Simplified - no complex status warnings */}

				{/* Form Fields */}
				<View className="gap-6">
					{/* Product Name */}
					<View>
						<Text className="mb-1 font-medium">Product Name *</Text>
						<TextInput
							placeholder="Enter product name"
							value={form.data.name || ""}
							onChangeText={(value) => form.set("name", value)}
							onBlur={() => form.validate("name")}
							variant={form.errors.name ? "error" : undefined}
							editable={!isDisabled}
						/>
						{form.errors.name && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.name}
							</Text>
						)}
					</View>

					{/* Product Description */}
					<View>
						<Text className="mb-1 font-medium">Description *</Text>
						<TextInput
							placeholder="Describe your product..."
							value={form.data.description || ""}
							onChangeText={(value) => form.set("description", value)}
							onBlur={() => form.validate("description")}
							variant={form.errors.description ? "error" : undefined}
							multiline
							numberOfLines={4}
							className="h-24"
							editable={!isDisabled}
						/>
						{form.errors.description && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.description}
							</Text>
						)}
					</View>

					{/* Price */}
					<View>
						<Text className="mb-1 font-medium">Price (৳) *</Text>
						<TextInput
							placeholder="Enter price in taka"
							value={form.data.price?.toString() || ""}
							onChangeText={(value) => {
								const numValue = parseInt(value) || 0
								form.set("price", numValue)
							}}
							onBlur={() => form.validate("price")}
							keyboardType="number-pad"
							variant={form.errors.price ? "error" : undefined}
							editable={!isDisabled}
						/>
						{form.errors.price && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.price}
							</Text>
						)}
					</View>

					{/* Stock */}
					<View>
						<Text className="mb-1 font-medium">Stock *</Text>
						<TextInput
							placeholder="Enter stock quantity"
							value={form.data.stock?.toString() || ""}
							onChangeText={(value) => {
								const numValue = parseInt(value) || 0
								form.set("stock", numValue)
							}}
							onBlur={() => form.validate("stock")}
							keyboardType="number-pad"
							variant={form.errors.stock ? "error" : undefined}
							editable={!isDisabled}
						/>
						{form.errors.stock && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.stock}
							</Text>
						)}
					</View>

					{/* Category */}
					<View>
						<Text className="mb-1 font-medium">Category *</Text>
						<Picker
							selectedValue={form.data.category || ""}
							onValueChange={(value) => {
								form.set("category", value)
							}}
							items={CATEGORIES}
							variant={form.errors.category ? "error" : undefined}
							disabled={isDisabled}
						/>
						{form.errors.category && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.category}
							</Text>
						)}
					</View>

					{/* Simplified Product Status Toggle (Edit mode only) */}
					{mode === "edit" && product && (
						<View>
							<View className="flex-row items-center gap-2">
								<Text className="font-medium">Product Live</Text>
								<Toggle
									value={product.status === "active"}
									onValueChange={(isToggledOn) => {
										if (product) {
											const newStatus = isToggledOn ? "active" : "inactive"
											setProduct({ ...product, status: newStatus })
										}
									}}
									disabled={isDisabled}
									size="lg"
								/>
							</View>
							<Text variant="secondary" className="mt-4 h-10 text-sm">
								{product.status === "active"
									? "Product is live and visible to customers."
									: "Product is hidden from customers."}
							</Text>
						</View>
					)}
				</View>

				{/* Simplified Action Buttons */}
				<View className="my-8 flex-1 justify-end">
					<View className="gap-4">
						{/* Save Button */}
						<Button
							onPress={handleSubmit}
							disabled={isDisabled}
							variant="outline"
							className="w-full"
						>
							{isSaving ? "Saving..." : mode === "create" ? "Save as Draft" : "Save Changes"}
						</Button>

						{/* Submit for Review Button */}
						{renderSubmitForReviewButton()}

						{/* Delete Button (Edit mode only) */}
						{mode === "edit" && product && (
							<Button
								onPress={handleDelete}
								disabled={isDisabled}
								variant="danger"
								className="mt-8 w-full"
							>
								Delete Product
							</Button>
						)}
					</View>
				</View>
			</View>
		</KeyboardAwareScrollView>
	)
}
