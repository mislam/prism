import { z } from "zod"
import { useState } from "react"

// Ultra simple form hook - just basic state
export function useForm<T extends Record<string, any>>(
	schema: z.ZodSchema<T>,
	initialData?: Partial<T>,
) {
	const [errors, setErrors] = useState<Record<string, string>>({})
	const [formData, setFormData] = useState<T>(() => {
		const shape = (schema as any).shape || (schema as any)._def?.shape
		if (!shape) throw new Error("Schema must be a Zod object schema")

		const initial: any = {}
		Object.keys(shape).forEach((field) => {
			const fieldSchema = shape[field]
			const defaultValue = initialData?.[field]

			if (defaultValue !== undefined) {
				initial[field] = defaultValue
			} else {
				// Set appropriate default based on field type
				const typeDefaults: Record<string, any> = {
					ZodString: "",
					ZodEnum: null,
					ZodNumber: null,
					ZodDate: null,
					ZodLiteral: null,
					ZodUnion: null,
					ZodBoolean: false,
					ZodArray: [],
					ZodObject: {},
				}

				// Handle ZodPipe and ZodOptional by looking at the underlying type
				let typeName = fieldSchema.constructor.name
				if (typeName === "ZodPipe") {
					typeName = fieldSchema._def.in.constructor.name
				} else if (typeName === "ZodOptional") {
					typeName = fieldSchema._def.innerType.constructor.name
				}
				initial[field] = typeDefaults[typeName]
			}
		})
		return initial as T
	})

	const set = (field: keyof T, value: T[keyof T]) => {
		setFormData((prev) => ({ ...prev, [field]: value }))
		// Clear error when user starts typing
		if (errors[field as string]) {
			setErrors((prev) => {
				const newErrors = { ...prev }
				delete newErrors[field as string]
				return newErrors
			})
		}
	}

	const validate = (field?: string): boolean => {
		// If field provided, validate single field
		if (field) {
			// Get the field schema
			const shape = (schema as any).shape || (schema as any)._def?.shape
			const fieldSchema = shape[field]

			if (!fieldSchema) return true

			// Get current value from form data
			const value = formData[field as keyof T]

			// Validate the field
			const result = fieldSchema.safeParse(value)

			if (result.success) {
				// Clear error
				setErrors((prev) => {
					const newErrors = { ...prev }
					delete newErrors[field]
					return newErrors
				})
				return true
			} else {
				// Set error
				const errorMessage = result.error.issues[0]?.message || "Invalid input"
				setErrors((prev) => ({
					...prev,
					[field]: errorMessage,
				}))
				return false
			}
		}

		// Otherwise, validate entire form
		const result = schema.safeParse(formData)

		if (result.success) {
			setErrors({})
			return true
		}

		const formErrors: Record<string, string> = {}

		result.error.issues.forEach((issue) => {
			const field = issue.path[0] as string
			if (field) {
				formErrors[field] = issue.message
			}
		})

		setErrors(formErrors)
		return false
	}

	return {
		data: formData,
		errors,
		set,
		validate,
	}
}
