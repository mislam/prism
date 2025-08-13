import type { ErrorHandler, NotFoundHandler } from "hono"
import { res } from "@/utils/response"

export const errorHandler: ErrorHandler = (err, c) => {
	console.error(err)
	return res.internalError(c)
}

export const notFoundHandler: NotFoundHandler = (c) => {
	return res.notFound(c)
}
