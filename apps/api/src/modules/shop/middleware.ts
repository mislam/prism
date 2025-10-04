import { and, eq, sql } from "drizzle-orm"

import type { Context, Next } from "hono"

import { getDb } from "@/adapters/database"
import { products, shops } from "@/db/schema"
import { res } from "@/utils/response"

/**
 * Middleware that ensures the authenticated user has a valid shop
 * Sets c.get("shop") with the shop data for use in handlers
 * Note: Requires requireAuth to be called before this middleware
 *
 * This middleware validates:
 * - Shop exists in database
 * - Shop is active (isActive: true)
 * - Data integrity is maintained
 */
export const requireShop = async (c: Context, next: Next) => {
	const userId = c.get("user").id
	const db = getDb(c)

	// Get the seller's shop
	const [shop] = await db
		.select()
		.from(shops)
		.where(and(eq(shops.sellerId, userId), eq(shops.isActive, true)))
		.limit(1)

	if (!shop) {
		return res.notFound(c, "Shop not found or inactive. Please complete shop setup first.")
	}

	// Set shop in context for handlers to use
	c.set("shop", shop)
	await next()
}

/**
 * Middleware that ensures a product exists and belongs to the authenticated user's shop
 * Sets c.get("product") with the product data for use in handlers
 * Expects product ID in URL parameter
 * Note: Requires requireAuth to be called before this middleware
 */
export const requireProductOwnership = async (c: Context, next: Next) => {
	const userId = c.get("user").id
	const productId = c.req.param("id")
	const db = getDb(c)

	// Get the seller's shop
	const [shop] = await db.select().from(shops).where(eq(shops.sellerId, userId)).limit(1)

	if (!shop) {
		return res.notFound(c, "Shop not found. Please complete shop setup first.")
	}

	// Get the product and verify ownership
	const [product] = await db
		.select()
		.from(products)
		.where(
			and(
				eq(products.id, productId),
				eq(products.shopId, shop.id),
				sql`${products.deletedAt} IS NULL`, // Only non-deleted products
			),
		)
		.limit(1)

	if (!product) {
		return res.notFound(c, "Product not found")
	}

	// Set both shop and product in context
	c.set("shop", shop)
	c.set("product", product)
	await next()
}
