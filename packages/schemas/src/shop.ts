import { z } from "zod"

import { address, district, phone, shopDescription, shopName, thana } from "./primitives"

// Shop Validation Schema (for creation and updates)
export const shopSchema = z.object({
	name: shopName,
	description: shopDescription.optional(),
	district: district,
	thana: thana,
	address: address,
	phone: phone,
})

// Export types for use in other files
export type ShopRequest = z.infer<typeof shopSchema>
