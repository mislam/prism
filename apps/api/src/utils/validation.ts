import { zValidator } from "@hono/zod-validator"

import type { Context } from "hono"
import type { z } from "zod"

import { res } from "@/utils/response"

// Re-export ValidationSchemas from shared types package
export { ValidationSchemas } from "@lalbag/types"

// Type for validated route handlers
export type Handler<T extends z.ZodType> = (
	c: Context<{ Variables: { validated: z.infer<T> } }>,
) => Response | Promise<Response>

/**
 * Creates a JSON validator middleware with consistent error handling
 * @param schema - Zod schema for validation
 * @returns Hono middleware for JSON validation
 */
export const validate = <T extends z.ZodType>(schema: T) =>
	zValidator("json", schema, (result, c: Context<{ Variables: { validated: z.infer<T> } }>) => {
		if (!result.success) {
			return res.validationError(c, result.error.issues)
		}
		c.set("validated", result.data)
	})
