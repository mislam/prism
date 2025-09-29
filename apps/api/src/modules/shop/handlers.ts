import { shopSchema } from "@lalbag/schemas"
import { eq } from "drizzle-orm"

import { requireAuth } from "../auth/middleware"

import type { Handler } from "@/utils/validation"
import type { Hono } from "hono"

import { getDb } from "@/adapters/database"
import { shops } from "@/db/schema"
import { res } from "@/utils/response"
import { validate } from "@/utils/validation"

// Create a new shop for the authenticated user
const createShop: Handler<typeof shopSchema> = async (c) => {
	console.log("validated", c.get("validated"))
	const userId = c.get("user").id
	const { name, description, district, thana, address, phone } = c.get("validated")
	const db = getDb(c)

	// Check if user already has a shop
	const [existingShop] = await db.select().from(shops).where(eq(shops.sellerId, userId)).limit(1)
	if (existingShop) {
		return res.conflict(c, "User already has a shop")
	}

	// Create new shop
	const [newShop] = await db
		.insert(shops)
		.values({
			sellerId: userId,
			name,
			description: description || null,
			district,
			thana,
			address,
			phone,
			isActive: true, // Auto-activate for now
		})
		.returning()

	return res.created(c, { shop: newShop })
}

export const registerRoutes = (app: Hono) => {
	app.post("/shop", validate(shopSchema), requireAuth, createShop)
}
