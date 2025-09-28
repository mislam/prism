import { createId } from "@paralleldrive/cuid2"
import { sql } from "drizzle-orm"
import {
	boolean,
	index,
	integer,
	jsonb,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core"

import type { InferInsertModel, InferSelectModel } from "drizzle-orm"

// Enums
export const genderEnum = pgEnum("gender", ["male", "female"])

// Authentication Table (Core auth data)
export const auth = pgTable("auth", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => createId()),
	phone: text("phone").unique().notNull(),
})

// Users Table (User identity and profile data)
// Shared primary key with AUTH: users.id === auth.id
export const users = pgTable("users", {
	id: text("id")
		.primaryKey()
		.references(() => auth.id, { onDelete: "cascade" }),
	name: text("name").notNull(),
	gender: genderEnum("gender").notNull(),
	birthYear: integer("birth_year").notNull(),
	email: text("email").unique(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// OTPs Table
export const otps = pgTable(
	"otps",
	{
		phone: text("phone").primaryKey(),
		code: text("code").notNull(),
		attempts: integer("attempts").default(0).notNull(),
		expiresAt: timestamp("expires_at").notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(table) => [
		// Composite index for rate limiting queries (phone + created_at)
		index("otps_phone_created_at_idx").on(table.phone, table.createdAt),
		// Index for cleanup jobs (expires_at)
		index("otps_expires_at_idx").on(table.expiresAt),
	],
)

// Refresh Tokens Table
export const tokens = pgTable(
	"tokens",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => createId()),
		authId: text("auth_id")
			.references(() => auth.id, { onDelete: "cascade" })
			.notNull(),
		token: text("token").unique().notNull(),
		deviceInfo: jsonb("device_info"),
		expiresAt: timestamp("expires_at").notNull(),
		revokedAt: timestamp("revoked_at"), // For security - mark tokens as revoked
		lastUsedAt: timestamp("last_used_at").defaultNow().notNull(), // Activity tracking
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(table) => [
		// Index for auth lookups
		index("tokens_auth_idx").on(table.authId),
		// Index for cleanup jobs (expires_at)
		index("tokens_expires_at_idx").on(table.expiresAt),
	],
)

// Shops Table (Seller's shop profile)
// One shop per seller: shops.seller_id === users.id (unique FK)
export const shops = pgTable(
	"shops",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => createId()),
		sellerId: text("seller_id")
			.references(() => users.id, { onDelete: "cascade" })
			.unique()
			.notNull(),
		name: text("name").notNull(), // Shop name, e.g., "Dhaka Crafts"
		description: text("description"), // Short bio
		district: text("district").notNull(), // Full text, e.g., "Dhaka"
		thana: text("thana").notNull(), // Full text, e.g., "Gulshan"
		address: text("address").notNull(), // Street, etc.
		phone: text("phone").notNull(), // Contact for COD
		logo: text("logo"), // Optional logo (upload later)
		isActive: boolean("is_active").default(false).notNull(), // For moderation
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at").defaultNow().notNull(),
	},
	(table) => [
		// Index for seller lookups
		index("shops_seller_id_idx").on(table.sellerId),
	],
)

// Products Table (Listings per shop)
export const products = pgTable(
	"products",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => createId()),
		shopId: text("shop_id")
			.references(() => shops.id, { onDelete: "cascade" })
			.notNull(),
		name: text("name").notNull(),
		description: text("description").notNull(),
		price: numeric("price", { precision: 10, scale: 2 }).notNull(), // BDT, e.g., "500.00"
		category: text("category").notNull(), // Simple text or enum (e.g., "Clothing")
		images: text("images")
			.array()
			.default(sql`'{}'::text[]`)
			.notNull(), // Array of images (default: empty array)
		stock: integer("stock").default(0).notNull(), // Stock quantity
		isActive: boolean("is_active").default(false).notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at").defaultNow().notNull(),
	},
	(table) => [
		// Index for shop lookups
		index("products_shop_id_idx").on(table.shopId),
		// Index for searching by name
		index("products_name_idx").on(table.name),
	],
)

// Type Inference
export type Auth = InferSelectModel<typeof auth>
export type NewAuth = InferInsertModel<typeof auth>

export type User = InferSelectModel<typeof users>
export type NewUser = InferInsertModel<typeof users>

export type OTP = InferSelectModel<typeof otps>
export type NewOTP = InferInsertModel<typeof otps>

export type Token = InferSelectModel<typeof tokens>
export type NewToken = InferInsertModel<typeof tokens>

export type Shop = InferSelectModel<typeof shops>
export type NewShop = InferInsertModel<typeof shops>

export type Product = InferSelectModel<typeof products>
export type NewProduct = InferInsertModel<typeof products>
