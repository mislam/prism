import { Hono } from "hono"
import * as health from "@/handlers/health"
import { errorHandler, notFoundHandler } from "@/middlewares/error"
import * as auth from "@/modules/auth"

const app = new Hono()

// Error handlers
app.onError(errorHandler)
app.notFound(notFoundHandler)

// Register routes
health.registerRoutes(app)
auth.registerRoutes(app)

export default app
