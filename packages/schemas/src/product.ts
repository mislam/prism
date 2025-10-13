import { z } from "zod"

import {
	category,
	price,
	productDescription,
	productName,
	productStatus,
	stock,
} from "./primitives"

// Product Creation Schema
export const createProductSchema = z.object({
	name: productName,
	description: productDescription,
	price: price,
	category: category,
	stock: stock,
	imageIds: z
		.array(z.string().min(1, "Image ID is required").max(100, "Image ID is too long"))
		.max(10, "Maximum 10 images allowed")
		.default([]),
})

// Product Update Schema (all fields optional)
export const updateProductSchema = z.object({
	name: productName.optional(),
	description: productDescription.optional(),
	price: price.optional(),
	category: category.optional(),
	stock: stock.optional(),
	imageIds: z
		.array(z.string().min(1, "Image ID is required").max(100, "Image ID is too long"))
		.max(10, "Maximum 10 images allowed")
		.optional(),
	status: productStatus.optional(),
})

// Product Query Schema (for listing with filters)
export const productQuerySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	category: category.optional(),
	search: z.string().max(100).optional(),
	status: productStatus.optional(),
})

// Image Upload Schema
export const imageUploadSchema = z.object({
	productId: z.string().nonempty("Product ID is required"),
	imageId: z.string().min(1, "Image ID is required").max(100, "Image ID is too long"),
})

// Export types for use in other files
export type CreateProductRequest = z.infer<typeof createProductSchema>
export type UpdateProductRequest = z.infer<typeof updateProductSchema>
export type ProductQueryRequest = z.infer<typeof productQuerySchema>
export type ImageUploadRequest = z.infer<typeof imageUploadSchema>
