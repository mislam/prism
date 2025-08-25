import { getItemAsync, setItemAsync, deleteItemAsync } from "expo-secure-store"

/**
 * Zustand storage adapter for expo-secure-store.
 * Provides secure storage for Zustand state persistence.
 */
export const secureStorage = {
	getItem: async (name: string): Promise<string | null> => {
		try {
			return await getItemAsync(name)
		} catch (error) {
			if (__DEV__) {
				console.error(`Failed to get item "${name}" from secure storage:`, error)
			}
			return null
		}
	},
	setItem: async (name: string, value: string): Promise<void> => {
		try {
			await setItemAsync(name, value)
		} catch (error) {
			if (__DEV__) {
				console.error(`Failed to set item "${name}" in secure storage:`, error)
			}
		}
	},
	removeItem: async (name: string): Promise<void> => {
		try {
			await deleteItemAsync(name)
		} catch (error) {
			if (__DEV__) {
				console.error(`Failed to remove item "${name}" from secure storage:`, error)
			}
		}
	},
}
