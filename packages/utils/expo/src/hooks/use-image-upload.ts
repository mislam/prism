import { useCallback, useEffect, useMemo, useState } from "react"

import * as ImagePicker from "expo-image-picker"

// Import auth store dynamically to avoid module loading issues
const getAuthStore = () => {
	try {
		const { useAuthStore } = require("@lalbag/auth/expo")
		return useAuthStore
	} catch (error) {
		console.warn("Failed to load auth store:", error)
		return null
	}
}

export interface ImageItem {
	url: string
	status: "preview" | "uploaded"
}

export interface UseImageUploadOptions {
	images: string[]
	onImagesChange: (images: string[]) => void
	maxImages?: number
	onError?: (message: string) => void
	api: {
		post: (
			url: string,
			data: unknown,
		) => Promise<{ data: { publicUrl: string; fields: { key: string; contentType: string } } }>
	}
}

export const useImageUpload = ({
	images,
	onImagesChange,
	maxImages = 5,
	onError,
	api,
}: UseImageUploadOptions) => {
	const [isPicking, setIsPicking] = useState(false)
	const [isUploading, setIsUploading] = useState(false)
	const [initialImages, setInitialImages] = useState<string[]>([])
	const [uploadingImages, setUploadingImages] = useState<Set<string>>(new Set())
	const [uploadedImages, setUploadedImages] = useState<Set<string>>(new Set())

	// Convert string array to ImageItem array, detecting status from URL
	const imageItems: ImageItem[] = useMemo(
		() =>
			images.map((url) => ({
				url,
				status: url.startsWith("file://") ? "preview" : "uploaded",
			})),
		[images],
	)

	// Helper to get only saved URLs (for saving to database)
	const getSavedUrls = () => {
		// Read directly from images prop to ensure we get the latest data
		return images.filter((url) => !url.startsWith("file://"))
	}

	// Helper to check if there are pending images to upload
	const hasPendingImages = () => imageItems.some((item) => item.status === "preview")

	// Helper to detect if images have changed (added, removed, or reordered)
	const hasUnsavedChanges = () => {
		if (initialImages.length === 0) return false

		// Check if arrays are different lengths
		if (initialImages.length !== images.length) return true

		// Check if arrays have different content
		const initialSet = new Set(initialImages)
		const currentSet = new Set(images)

		// Check if any images were added or removed
		if (initialSet.size !== currentSet.size) return true

		// Check if any initial images are missing
		for (const initialImage of initialImages) {
			if (!currentSet.has(initialImage)) return true
		}

		// Check if order has changed
		for (let i = 0; i < initialImages.length; i++) {
			if (initialImages[i] !== images[i]) return true
		}

		return false
	}

	// Upload a single image
	const uploadImage = useCallback(
		async (imageUrl: string) => {
			if (!imageUrl.startsWith("file://")) {
				// Already uploaded
				return imageUrl
			}

			// Mark as uploading
			setUploadingImages((prev) => new Set(prev).add(imageUrl))

			try {
				// Get file info
				const fileName = imageUrl.split("/").pop() || "image.jpg"
				const contentType = "image/jpeg"

				// Get presigned URL
				const presignedResponse = await api.post("~/upload/presigned-url", {
					contentType,
					fileName,
				})

				const { publicUrl, fields } = presignedResponse.data

				// Convert file to blob
				const fileResponse = await fetch(imageUrl)
				const fileBlob = await fileResponse.blob()

				// Upload to direct endpoint
				const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL
				const uploadUrl = `${baseUrl}/upload/direct?key=${encodeURIComponent(fields.key)}&contentType=${encodeURIComponent(fields.contentType)}`

				// Get auth token
				const authStore = getAuthStore()
				if (!authStore) throw new Error("Auth store not available")
				const { accessToken } = authStore.getState()

				const uploadResponse = await fetch(uploadUrl, {
					method: "POST",
					body: fileBlob,
					headers: {
						"Content-Type": "application/octet-stream",
						Authorization: `Bearer ${accessToken || ""}`,
					},
				})

				if (!uploadResponse.ok) {
					throw new Error(`Upload failed: ${uploadResponse.status}`)
				}

				// Mark as uploaded
				setUploadedImages((prev) => new Set(prev).add(imageUrl))
				setUploadingImages((prev) => {
					const newSet = new Set(prev)
					newSet.delete(imageUrl)
					return newSet
				})

				return publicUrl
			} catch (error) {
				// Remove from uploading on error
				setUploadingImages((prev) => {
					const newSet = new Set(prev)
					newSet.delete(imageUrl)
					return newSet
				})
				onError?.("Failed to upload image")
				throw error
			}
		},
		[api, onError],
	)

	// Upload all pending images
	const uploadPending = useCallback(async () => {
		const pendingImages = imageItems.filter((item) => item.status === "preview")

		if (pendingImages.length === 0) {
			return []
		}

		setIsUploading(true)

		try {
			// Upload each pending image sequentially
			const uploadResults: Array<{ oldUrl: string; newUrl: string }> = []
			for (const item of pendingImages) {
				const uploadedUrl = await uploadImage(item.url)
				uploadResults.push({ oldUrl: item.url, newUrl: uploadedUrl })
			}

			// Update images array with uploaded URLs
			const newImages = images.map((url) => {
				const result = uploadResults.find((r) => r.oldUrl === url)
				return result ? result.newUrl : url
			})

			onImagesChange(newImages)

			// Return the uploaded URLs directly
			return uploadResults.map((r) => r.newUrl)
		} catch (error) {
			onError?.("Failed to upload images")
			throw error
		} finally {
			setIsUploading(false)
		}
	}, [imageItems, images, onImagesChange, uploadImage, onError])

	// Upload pending images and return all URLs (existing + newly uploaded)
	const uploadAndGetUrls = useCallback(async () => {
		if (hasPendingImages()) {
			// Upload new images and get their URLs
			const newUploadedUrls = await uploadPending()

			// Create a mapping of old URLs to new URLs
			const urlMapping = new Map<string, string>()
			const pendingImages = imageItems.filter((item) => item.status === "preview")

			// Map each pending image to its uploaded URL
			pendingImages.forEach((item, index) => {
				urlMapping.set(item.url, newUploadedUrls[index])
			})

			// Replace file:// URLs with uploaded URLs while preserving the exact order
			return images.map((url) => {
				if (url.startsWith("file://")) {
					return urlMapping.get(url) || url
				}
				return url
			})
		} else {
			// If no pending uploads, get existing saved URLs
			return getSavedUrls()
		}
	}, [uploadPending, images, imageItems])

	// Track initial images for change detection
	useEffect(() => {
		if (initialImages.length === 0 && images.length > 0) {
			setInitialImages([...images])
		}
	}, [images, initialImages.length])

	// Pre-request permissions on component mount for better UX
	useEffect(() => {
		ImagePicker.requestMediaLibraryPermissionsAsync()
	}, [])

	const pickImage = useCallback(async () => {
		if (isPicking) return

		// Check if we've reached the maximum number of images
		if (images.length >= maxImages) {
			onError?.(`Maximum ${maxImages} images allowed`)
			return
		}

		setIsPicking(true)
		try {
			// Launch image picker
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ["images"],
				allowsEditing: true,
				aspect: [4, 3],
				quality: 0.8,
				allowsMultipleSelection: false,
			})

			if (!result.canceled && result.assets[0]) {
				const asset = result.assets[0]
				// Add the image URI as preview (file:// URL)
				onImagesChange([...images, asset.uri])
			}
		} catch {
			onError?.("Failed to pick image")
		} finally {
			setIsPicking(false)
		}
	}, [images, onImagesChange, isPicking, maxImages, onError])

	const removeImage = useCallback(
		(index: number) => {
			const newImages = images.filter((_, i) => i !== index)
			onImagesChange(newImages)
		},
		[images, onImagesChange],
	)

	// Helper functions for UI status indicators
	const isImageUploading = useCallback(
		(imageUrl: string) => {
			return uploadingImages.has(imageUrl)
		},
		[uploadingImages],
	)

	const isImageUploaded = useCallback(
		(imageUrl: string) => {
			return uploadedImages.has(imageUrl)
		},
		[uploadedImages],
	)

	return {
		images,
		isPicking,
		isUploading,
		pickImage,
		removeImage,
		maxImages,
		// Upload management helpers
		uploadAndGetUrls,
		// Change detection
		hasUnsavedChanges,
		// Upload status helpers
		isImageUploading,
		isImageUploaded,
	}
}
