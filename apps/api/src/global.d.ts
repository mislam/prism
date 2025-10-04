import type { Product, Shop } from "@/db/schema"

// User context types
interface UserContext {
	id: string
}

// Extend Hono's ContextVariableMap to include our custom variables
declare module "hono" {
	interface ContextVariableMap {
		user: UserContext
		shop?: Shop // Optional, set by requireShop middleware
		product?: Product // Optional, set by requireProductOwnership middleware
	}
}
