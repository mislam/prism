import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { api } from "@lalbag/auth/expo"
import { Alert, Button, colors, Icon, Text, TextInput } from "@lalbag/ui/expo"
import { getDisplayImageUrl } from "@lalbag/utils/expo"
import { formatNumber } from "@lalbag/utils/shared"
import { debounce } from "lodash"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
	ActivityIndicator,
	FlatList,
	Image,
	RefreshControl,
	TouchableOpacity,
	View,
} from "react-native"

import { router } from "expo-router"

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

interface ProductsResponse {
	items: Product[]
	meta: {
		pagination: {
			page: number
			limit: number
			total: number
			totalPages: number
		}
	}
}

export default function ProductsScreen() {
	const insets = useSafeAreaInsets()
	const [products, setProducts] = useState<Product[]>([])
	const [loading, setLoading] = useState(true)
	const [refreshing, setRefreshing] = useState(false)
	const [searchQuery, setSearchQuery] = useState("")
	const [error, setError] = useState<string | null>(null)
	const [pagination, setPagination] = useState({
		page: 1,
		limit: 20, // Load 20 products at a time
		total: 0,
		totalPages: 0,
	})
	const isLoadingRef = useRef(false)
	const isLoadingMoreRef = useRef(false)

	const loadProducts = useCallback(
		async (page = 1, search = "") => {
			// Prevent multiple simultaneous calls
			if (isLoadingRef.current) return

			try {
				isLoadingRef.current = true
				setLoading(true)
				const params = new URLSearchParams({
					page: page.toString(),
					limit: pagination.limit.toString(),
					...(search && { search }),
				})

				const response = await api.get<ProductsResponse>(`~/products?${params}`)
				const {
					items: newProducts,
					meta: { pagination: newPagination },
				} = response.data

				if (page === 1) {
					setProducts(newProducts)
				} else {
					setProducts((prev) => {
						// Filter out any products that might already exist to prevent duplicates
						const existingIds = new Set(prev.map((p) => p.id))
						const uniqueNewProducts = newProducts.filter((p) => !existingIds.has(p.id))
						return [...prev, ...uniqueNewProducts]
					})
				}
				setPagination(newPagination)
			} catch (error: any) {
				const errorMessage = error.response?.data?.error || "Failed to load products"
				setError(errorMessage)
				Alert.toast({
					variant: "error",
					message: errorMessage,
				})
			} finally {
				isLoadingRef.current = false
				isLoadingMoreRef.current = false
				setLoading(false)
				setRefreshing(false)
			}
		},
		[pagination.limit],
	)

	const handleRefresh = async () => {
		setRefreshing(true)
		setSearchQuery("")
		setError(null)
		loadProducts(1, "")
	}

	const handleRetry = () => {
		setError(null)
		loadProducts(1, searchQuery)
	}

	// Debounced search to prevent excessive API calls
	const debouncedSearch = useMemo(
		() =>
			debounce((query: string) => {
				loadProducts(1, query)
			}, 300),
		[loadProducts],
	)

	const handleSearch = (query: string) => {
		setSearchQuery(query)
		debouncedSearch(query)
	}

	const handleLoadMore = () => {
		// Prevent multiple simultaneous load more calls
		if (isLoadingMoreRef.current) return

		// Only load more if we have more pages and we're not loading
		if (
			pagination.page < pagination.totalPages &&
			!loading &&
			!refreshing &&
			products.length > 0 &&
			!isLoadingRef.current
		) {
			isLoadingMoreRef.current = true
			loadProducts(pagination.page + 1, searchQuery)
		}
	}

	useEffect(() => {
		loadProducts()
	}, []) // eslint-disable-line react-hooks/exhaustive-deps

	// Cleanup refs on unmount to prevent memory leaks
	useEffect(() => {
		return () => {
			isLoadingRef.current = false
			isLoadingMoreRef.current = false
		}
	}, [])

	const renderProduct = ({ item }: { item: Product }) => (
		<TouchableOpacity
			className="mt-px border-b border-slate-100 p-4 dark:border-slate-800"
			onPress={() => router.push(`/(tabs)/products/${item.id}`)}
			activeOpacity={1}
		>
			<View className="flex-row">
				{/* Product Image */}
				<View className="mr-4 h-20 w-20 rounded-lg bg-gray-100 dark:bg-slate-800">
					{item.imageIds.length > 0 ? (
						<Image
							source={{ uri: getDisplayImageUrl(item.imageIds[0], "large") }}
							className="h-full w-full rounded-lg"
							resizeMode="cover"
						/>
					) : (
						<View className="flex-1 items-center justify-center">
							<Text className="text-xs text-gray-400 dark:text-gray-500">No Image</Text>
						</View>
					)}
				</View>

				{/* Product Details */}
				<View className="flex-1">
					<Text numberOfLines={3}>{item.name}</Text>
					<View className="mt-2 flex-row items-center justify-between">
						<View className="flex-row items-center">
							<Text className="mr-0.5 text-xs">৳</Text>
							<Text className="font-semibold">{formatNumber(item.price)}</Text>
						</View>
						<View className="flex-row items-center gap-3">
							{/* Status badge */}
							{item.status !== "active" && (
								<View
									className={`rounded-full px-2 py-1 ${
										item.status === "draft"
											? "bg-gray-400/30 dark:bg-gray-500/30"
											: item.status === "pending_review"
												? "bg-blue-400/30 dark:bg-blue-500/30"
												: item.status === "rejected"
													? "bg-red-400/30 dark:bg-red-500/30"
													: "bg-yellow-400/30 dark:bg-yellow-500/30" // inactive
									}`}
								>
									<Text className="text-xs font-medium capitalize">
										{item.status === "pending_review"
											? "Under Review"
											: item.status === "rejected"
												? "Rejected"
												: item.status}
									</Text>
								</View>
							)}
							<Text variant="secondary" className="text-sm">
								Stock: {item.stock}
							</Text>
						</View>
					</View>
				</View>
			</View>
		</TouchableOpacity>
	)

	const renderEmpty = () => (
		<View className="flex-1 items-center justify-center py-12">
			<Text className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
				No products found
			</Text>
			<Text className="mb-6 text-center text-gray-600 dark:text-gray-400">
				{searchQuery ? "Try adjusting your search" : "Start by adding your first product"}
			</Text>
			<Button onPress={() => router.push("/(tabs)/products/add")}>Add Product</Button>
		</View>
	)

	const renderError = () => (
		<View className="flex-1 items-center justify-center py-12">
			<Text variant="secondary" className="mb-6 text-center">
				{error}
			</Text>
			<Button onPress={handleRetry}>Try Again</Button>
		</View>
	)

	const renderFooter = () => {
		// Initial loading state
		if (loading && products.length === 0) {
			return (
				<View className="py-8">
					<ActivityIndicator size="large" />
				</View>
			)
		}

		// Loading more products
		if (loading && products.length > 0) {
			return (
				<View className="h-20 items-center justify-center">
					<ActivityIndicator size="large" />
				</View>
			)
		}

		// End of list reached
		if (pagination.page >= pagination.totalPages && products.length > 0) {
			return (
				<View className="py-4">
					<Text className="text-center text-sm text-gray-500 dark:text-gray-400">
						{pagination.total} products total
					</Text>
				</View>
			)
		}

		// Default: empty space for better spacing
		return <View className="h-20" />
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
					<Text className="text-lg font-semibold">Products</Text>
					{/* Add Button */}
					<TouchableOpacity
						onPress={() => router.push("/(tabs)/products/add")}
						className="absolute right-0 h-12 flex-row items-center justify-end pr-0.5"
						activeOpacity={0.8}
					>
						<Icon
							name="add"
							size={24}
							lightColor={colors.indigo[600]}
							darkColor={colors.indigo[400]}
						/>
						<Text variant="primary" className="font-medium">
							Add
						</Text>
					</TouchableOpacity>
				</View>

				{/* Search Bar */}
				<TextInput
					placeholder="Search products..."
					value={searchQuery}
					onChangeText={handleSearch}
					className="mt-4"
				/>
			</View>

			{/* Product List */}
			<FlatList
				contentContainerStyle={{ flexGrow: 1 }}
				data={products}
				renderItem={renderProduct}
				keyExtractor={(item) => item.id}
				refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
				onEndReached={handleLoadMore}
				onEndReachedThreshold={0.5} // Start loading when 50% from bottom (for smoother UX)
				ListEmptyComponent={!loading ? (error ? renderError : renderEmpty) : null}
				ListFooterComponent={renderFooter}
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled" // Allows tapping on items when keyboard is open
				keyboardDismissMode="on-drag" // Dismisses keyboard when user scrolls
			/>
		</View>
	)
}
