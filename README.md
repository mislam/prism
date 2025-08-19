# Lalbag (monorepo)

Modern TypeScript-first marketplace platform built with a scalable monorepo architecture.

## 🏗️ Architecture

- **`apps/api`**: Hono v4.8.10 API for Cloudflare Workers
- **`packages/`**: Shared libraries and utilities (future)
- **Infrastructure**: Docker Compose for local development

## 🚀 Quick Start

### Prerequisites

- Node.js >= 22.0.0
- pnpm >= 10.14.0
- Docker Desktop

### Setup

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp apps/api/.dev.vars.example apps/api/.dev.vars

# Generate JWT secret
pnpm --filter @lalbag/api gen:jwt-secret
```

### Development

```bash
# Start infrastructure (PostgreSQL, Neon Proxy, MinIO)
pnpm dev:up

# Start all apps in development mode (using Turbo)
pnpm dev

# Start API development server only
pnpm dev:api

# Stop infrastructure
pnpm dev:down
```

### Database Operations

```bash
# Push schema changes
pnpm db:push

# Reset database
pnpm db:reset

# Open Drizzle Studio
pnpm db:admin
```

### Code Quality

```bash
# Format code across all apps
pnpm format

# Type check across all apps (using Turbo)
pnpm typecheck

# Lint code across all apps (using Turbo)
pnpm lint

# Fix lint issues across all apps (using Turbo)
pnpm lint:fix
```

### Git Hooks

This project uses [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/okonet/lint-staged) to ensure code quality:

- **Pre-commit**: Automatically formats staged files, runs type checking, and linting
- **Commit-msg**: Validates commit message format (conventional commits)

The hooks run the following pipeline:

1. **Format**: Prettier formatting on staged files
2. **Lint**: ESLint linting across the monorepo
3. **Typecheck**: TypeScript type checking across the monorepo

## 📁 Project Structure

```
lalbag/
├── apps/
│   └── api/              # Hono app
├── packages/             # Shared packages
├── scripts/              # Development scripts
├── compose.yaml          # Docker services
├── drizzle.config.ts     # Drizzle configuration
├── turbo.json            # Build system configuration
└── package.json          # Root dependencies & scripts
```

## 🐳 Local Services

The development environment includes:

- **PostgreSQL 17**: Main database (localhost:5432)
- **Neon Proxy**: Enables Neon serverless driver with local PostgreSQL (localhost:4444)
- **MinIO**: Object storage (localhost:9000, Console: localhost:9001)

## 📚 Documentation

- [API Documentation](apps/api/README.md)
- [Authentication Guide](apps/api/docs/auth.md)
- [SMS Provider Guide](apps/api/docs/sms.md)
