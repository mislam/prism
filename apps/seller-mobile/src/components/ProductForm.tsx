import React, { useCallback, useEffect, useState } from "react"

import { api } from "@lalbag/auth/expo"
import { createProductSchema } from "@lalbag/schemas"
import { Alert, Button, Picker, Text, TextInput, Toggle } from "@lalbag/ui/expo"
import { useForm, useImageUpload } from "@lalbag/utils/expo"
import { KeyboardAwareScrollView } from "react-native-keyboard-controller"

import { ActivityIndicator, View } from "react-native"

import { router } from "expo-router"

import { ImageGrid } from "./ImageGrid"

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
	imageIds: string[]
	status: "draft" | "pending_review" | "active" | "rejected" | "inactive"
	createdAt: string
	updatedAt: string
}

interface ProductFormProps {
	mode: "create" | "edit"
	productId?: string
}

export default function ProductForm({ mode, productId }: ProductFormProps) {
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
		imageIds: [],
	})

	// Memoized callbacks for image upload hook
	const handleImagesChange = useCallback(
		(images: string[]) => {
			console.log("handleImagesChange called with:", images)
			console.log("Current form.data.imageIds before update:", form.data.imageIds)

			// Force immediate update
			form.set("imageIds", images)

			// Log immediately after setting
			console.log("Form data immediately after set:", form.data)

			// Also log after a small delay to see if it updates
			setTimeout(() => {
				console.log("Form data after handleImagesChange (delayed):", form.data)
			}, 10)
		},
		[form],
	)

	// Memoized callback for image error handling
	const handleImageError = useCallback((message: string) => {
		Alert.toast({ variant: "error", message })
	}, [])

	// Image upload hook
	const {
		images,
		displayUrls,
		pickImage,
		removeImage,
		maxImages,
		isPicking,
		isUploading,
		uploadAndGetImageIds,
		hasUnsavedChanges,
		isImageUploading,
		isImageUploaded,
	} = useImageUpload({
		images: form.data.imageIds || [],
		onImagesChange: handleImagesChange,
		maxImages: 5,
		onError: handleImageError,
		api: api,
		enableResizing: true,
		requiredSizes: ["thumbnail", "medium", "large"],
		maxFileSize: 5,
		displaySize: "large",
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

	// Populate form when product data is initially loaded in edit mode
	useEffect(() => {
		if (product?.id && mode === "edit") {
			// Set each field individually
			form.set("name", product.name)
			form.set("description", product.description)
			form.set("price", product.price)
			form.set("category", product.category)
			form.set("stock", product.stock)
			form.set("imageIds", product.imageIds || [])
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [product?.id, mode]) // 'form' is excluded from dependencies to prevent infinite re-renders

	const handleSubmit = async () => {
		// First, upload pending images and get all imageIds (existing + newly uploaded)
		setIsSaving(true)
		try {
			const uploadedImageIds = await uploadAndGetImageIds()

			console.log("Form data before upload:", form.data)
			console.log("Uploaded imageIds:", uploadedImageIds)

			// Wait for React state to update after onImagesChange
			await new Promise((resolve) => setTimeout(resolve, 100))

			// Now validate form with proper imageIds
			console.log("Form data after upload:", form.data)
			console.log("Form errors:", form.errors)

			// Use uploadedImageIds for validation since we know they're correct
			const formDataWithCorrectImages = {
				...form.data,
				imageIds: uploadedImageIds,
			}

			// Validate the form data with correct image IDs
			const validationResult = createProductSchema.safeParse(formDataWithCorrectImages)
			if (!validationResult.success) {
				console.log("Validation failed with errors:", validationResult.error.issues)
				Alert.toast({
					variant: "error",
					message: "Please fix the errors and try again.",
				})
				return
			}

			if (mode === "create") {
				// Create product with uploaded imageIds
				const productData = {
					...form.data,
					imageIds: uploadedImageIds,
				}
				await api.post("~/products", productData)
				Alert.toast({
					variant: "success",
					message: "Product created successfully",
				})
				router.replace("/(tabs)/products")
			} else {
				// Update product with uploaded imageIds
				const updateData: any = {
					...form.data,
					imageIds: uploadedImageIds,
				}
				// Include status if product exists
				if (product?.status) {
					updateData.status = product.status
				}

				// Update product
				await api.put(`~/products/${productId}`, updateData)

				Alert.toast({
					variant: "success",
					message: "Product updated successfully",
				})

				// Navigate to products screen
				router.replace("/(tabs)/products")
			}
		} catch (error: any) {
			Alert.toast({
				variant: "error",
				message: error?.response?.data?.error || "Failed to save product",
			})
		} finally {
			setIsSaving(false)
		}
	}

	// Loading state
	if (loading) {
		return (
			<View className="flex-1 bg-white dark:bg-slate-900">
				<View className="flex-1 items-center justify-center">
					<ActivityIndicator size="large" />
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
							editable={!isSaving}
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
							editable={!isSaving}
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
							editable={!isSaving}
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
							editable={!isSaving}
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
							disabled={isSaving}
						/>
						{form.errors.category && (
							<Text variant="error" className="mt-1 text-sm">
								{form.errors.category}
							</Text>
						)}
					</View>

					{/* Product Images */}
					<View>
						<Text className="mb-2 font-medium">
							Product Images ({images.length}/{maxImages})
						</Text>

						{/* Image Grid */}
						<ImageGrid
							images={images}
							onImagesChange={(images) => form.set("imageIds", images)}
							maxImages={maxImages}
							onPickImage={pickImage}
							onRemoveImage={removeImage}
							isPicking={isPicking}
							isSaving={isSaving}
							isImageUploading={isImageUploading}
							isImageUploaded={isImageUploaded}
							displaySize="large"
						/>

						<Text variant="secondary" className="mt-4 text-sm">
							{images.length === 0
								? `Add up to ${maxImages} images to showcase your product`
								: images.length < maxImages
									? `Add ${maxImages - images.length} more images to showcase your product`
									: ""}
						</Text>

						{/* Change Indicator */}
						{hasUnsavedChanges() && (
							<Alert
								variant="info"
								message="Images have been modified. Remember to save your changes."
								className="mt-4"
							/>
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
									disabled={isSaving}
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

				{/* Action Buttons */}
				<View className="my-8 flex-1 justify-end">
					<View className="gap-4">
						{/* Save Button */}
						<Button onPress={handleSubmit} disabled={isSaving || isUploading} className="w-full">
							{isSaving ? "Saving..." : mode === "create" ? "Save as Draft" : "Save Changes"}
						</Button>
					</View>
				</View>
			</View>
		</KeyboardAwareScrollView>
	)
}
