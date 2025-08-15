# Lalbag API

Modern TypeScript-first marketplace API built with Hono v4.8.10 for Cloudflare Workers. Targets ~10ms cold starts with scalable, low-maintenance architecture serving mobile apps with secure token-based authentication.

## Tech Stack

- **Runtime**: Cloudflare Workers
- **Framework**: Hono v4.8.10 (fast, lightweight)
- **Database**: Neon Postgres with Drizzle ORM v0.44.4
- **Authentication**: SMS OTP with access token + refresh token strategy
- **Validation**: Zod schemas with centralized validation utilities and type-safe request handling

## Project Structure

```
src/
├── index.ts               # Application entry point
├── handlers/              # Business logic and route handlers
│   └── health.ts          # Health check with DB connectivity
├── middlewares/           # Request/response middleware
│   └── error.ts           # Error handling middleware with comprehensive error types
├── modules/               # Feature modules
│   └── auth/              # Authentication module
│       ├── index.ts       # Module exports
│       ├── handlers.ts    # Auth route handlers
│       ├── middleware.ts  # Auth middleware
│       ├── types.ts       # Auth-specific types
│       └── config.ts      # Auth configuration
├── utils/                 # Shared utilities
│   ├── date.ts            # Date/time utilities
│   ├── response.ts        # JSON response helpers (res.*)
│   └── validation.ts      # Centralized validation schemas and middleware
├── adapters/              # External services
│   ├── database.ts        # Neon database adapter
│   └── sms.ts             # SMS service adapter
└── db/                    # Database schema
    └── schema.ts          # Drizzle schema (auth, users, tokens, OTPs)
```

## Core Patterns

- **Response Format**: JSON-centric responses

  ```typescript
  // Success
  { ok: true, data, message?, meta? }
  // Error
  { ok: false, error, code?, details? }
  ```

- **Request Validation**: Centralized Zod schemas with type-safe handlers

  ```typescript
  app.post("/users", validate(userSchema), createUser)
  ```

- **Authentication**: Mobile-first token strategy
  - Access Token: JWT (30 minutes) for API access
  - Refresh Token: Cryptographically secure base36 string (30 days) for token renewal
  - Comprehensive input validation with sanitization and age restrictions

## API & Security Docs

- See Authentication Guide (`docs/auth.md`) for the full API reference, authentication lifecycle, token behavior, database model, and security design.

## Environment Variables

```bash
# Required
DATABASE_URL=postgresql://user:pass@host:port/db
JWT_SECRET=your-64-character-secret-key
SMS_API_KEY=your-sms-api-key
SMS_SENDER_ID=your-sms-sender-id

# Optional (local development only; omit in deployment)
ENV=development
```

> **Note**: Use `getEnv(c)` helper for type-safe access to environment variables and `isDev(c)` for environment checks. The `ENV` variable controls development vs production behavior (e.g., SMS logging vs actual sending, Neon proxy). If unset, the app behaves as production. Do not set `ENV` for Cloudflare deployment unless you explicitly need non-production behavior.

## Documentation

- Authentication Guide: [docs/auth.md](docs/auth.md)
- SMS Provider: [docs/sms.md](docs/sms.md)
