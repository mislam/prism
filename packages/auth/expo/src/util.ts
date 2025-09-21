import { type ErrorResponse, UNKNOWN_ERROR } from "@lalbag/types"
import { logger } from "@lalbag/utils/expo"

import { useAuthStore } from "./store"

// Helper function to set error state and throw error
export const setErrorState = (error: unknown): Error => {
	const errorMessage =
		typeof error === "string"
			? error
			: ((error as ErrorResponse).error ?? (error as Error).message ?? UNKNOWN_ERROR.error)
	const errorCode = (error as ErrorResponse).code ?? UNKNOWN_ERROR.code

	useAuthStore.setState({
		error: errorMessage,
		isLoading: false,
	})

	// Log error
	logger.debug(`${errorCode}: ${errorMessage}`)

	return new Error(errorMessage)
}
