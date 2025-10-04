import {
	createProductSchema,
	imageUploadSchema,
	productQuerySchema,
	updateProductSchema,
} from "@lalbag/schemas"
import { and, desc, eq, ilike, or, sql } from "drizzle-orm"

import { requireAuth } from "../modules/auth/middleware"
import { requireProductOwnership, requireShop } from "../modules/shop"

import type { Handler } from "@/utils/validation"
import type { Context, Hono } from "hono"

import { getDb } from "@/adapters/database"
import { products } from "@/db/schema"
import { res } from "@/utils/response"
import { validate, validateQuery } from "@/utils/validation"

// Create a new product for the authenticated seller's shop
const createProduct: Handler<typeof createProductSchema> = async (c) => {
	const shop = c.get("shop")! // Guaranteed by requireShop middleware
	const { name, description, price, category, stock, images } = c.get("validated")
	const db = getDb(c)

	// Create new product
	const [newProduct] = await db
		.insert(products)
		.values({
			shopId: shop.id,
			name,
			description,
			price,
			category,
			stock,
			images,
			status: "draft", // Products start as draft for moderation
		})
		.returning()

	return res.created(c, { product: newProduct })
}

// Get products for the authenticated seller's shop
const getProducts: Handler<typeof productQuerySchema> = async (c) => {
	const shop = c.get("shop")! // Guaranteed by requireShop middleware
	const db = getDb(c)

	// Get validated query parameters
	const { page, limit, search, category, status } = c.get("validated")

	// Build where conditions
	const whereConditions = [
		eq(products.shopId, shop.id),
		sql`${products.deletedAt} IS NULL`, // Only non-deleted products
	]

	// Add search filter
	if (search) {
		whereConditions.push(
			or(ilike(products.name, `%${search}%`), ilike(products.description, `%${search}%`))!,
		)
	}

	// Add category filter
	if (category) {
		whereConditions.push(eq(products.category, category))
	}

	// Add status filter
	if (status) {
		whereConditions.push(eq(products.status, status))
	}

	// Get total count
	const [{ count }] = await db
		.select({ count: sql`count(*)` })
		.from(products)
		.where(and(...whereConditions))

	// Get products with pagination
	const productList = await db
		.select()
		.from(products)
		.where(and(...whereConditions))
		.orderBy(desc(products.createdAt))
		.limit(limit)
		.offset((page - 1) * limit)

	return res.paginated(c, productList, {
		page,
		limit,
		total: Number(count),
		totalPages: Math.ceil(Number(count) / limit),
	})
}

// Get a single product by ID
const getProduct = async (c: Context) => {
	const product = c.get("product")! // Guaranteed by requireProductOwnership middleware
	return res.ok(c, { product })
}

// Update a product
const updateProduct: Handler<typeof updateProductSchema> = async (c) => {
	const product = c.get("product")! // Guaranteed by requireProductOwnership middleware
	const shop = c.get("shop")! // Guaranteed by requireProductOwnership middleware
	const updateData = c.get("validated")
	const db = getDb(c)

	// Update the product (ensure it belongs to the shop)
	const [updatedProduct] = await db
		.update(products)
		.set({
			...updateData,
			updatedAt: new Date(),
		})
		.where(and(eq(products.id, product.id), eq(products.shopId, shop.id)))
		.returning()

	return res.ok(c, { product: updatedProduct })
}

// Submit product for review
const submitForReview = async (c: Context) => {
	const product = c.get("product")! // Guaranteed by requireProductOwnership middleware
	const shop = c.get("shop")! // Guaranteed by requireProductOwnership middleware
	const db = getDb(c)

	// Update product status to pending_review
	const [updatedProduct] = await db
		.update(products)
		.set({
			status: "pending_review",
			updatedAt: new Date(),
		})
		.where(and(eq(products.id, product.id), eq(products.shopId, shop.id)))
		.returning()

	return res.ok(c, {
		product: updatedProduct,
		message: "Product submitted for review successfully",
	})
}

// Delete a product
const deleteProduct = async (c: Context) => {
	const product = c.get("product")! // Guaranteed by requireProductOwnership middleware
	const shop = c.get("shop")! // Guaranteed by requireProductOwnership middleware
	const db = getDb(c)

	// Soft delete the product by setting deletedAt timestamp (ensure it belongs to the shop)
	await db
		.update(products)
		.set({
			deletedAt: new Date(),
			updatedAt: new Date(),
		})
		.where(and(eq(products.id, product.id), eq(products.shopId, shop.id)))

	return res.ok(c, { message: "Product deleted successfully" })
}

// Add image to product
const addProductImage: Handler<typeof imageUploadSchema> = async (c) => {
	const { productId, imageUrl } = c.get("validated")
	const shop = c.get("shop")! // Guaranteed by requireShop middleware
	const db = getDb(c)

	// Get the product and verify ownership
	const [product] = await db
		.select()
		.from(products)
		.where(
			and(
				eq(products.id, productId),
				eq(products.shopId, shop.id),
				sql`${products.deletedAt} IS NULL`,
			),
		)
		.limit(1)

	if (!product) {
		return res.notFound(c, "Product not found")
	}

	// Add image to product's images array
	const updatedImages = [...product.images, imageUrl]
	const [updatedProduct] = await db
		.update(products)
		.set({
			images: updatedImages,
			updatedAt: new Date(),
		})
		.where(and(eq(products.id, productId), eq(products.shopId, shop.id)))
		.returning()

	return res.ok(c, { product: updatedProduct })
}

export const registerRoutes = (app: Hono) =>
	app
		// Shop operations: requireAuth + requireShop (redundant but explicit for clarity)
		.post("/products", requireAuth, requireShop, validate(createProductSchema), createProduct)
		.get("/products", requireAuth, requireShop, validateQuery(productQuerySchema), getProducts)
		// Product operations: requireAuth + requireProductOwnership (redundant but explicit for clarity)
		.get("/products/:id", requireAuth, requireProductOwnership, getProduct)
		.put(
			"/products/:id",
			requireAuth,
			requireProductOwnership,
			validate(updateProductSchema),
			updateProduct,
		)
		.post("/products/:id/submit-review", requireAuth, requireProductOwnership, submitForReview)
		.delete("/products/:id", requireAuth, requireProductOwnership, deleteProduct)
		// Image upload: requireAuth + requireShop for consistency
		.post(
			"/products/images",
			requireAuth,
			requireShop,
			validate(imageUploadSchema),
			addProductImage,
		)
