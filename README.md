# Lalbag (monorepo)

A modern TypeScript-first marketplace built with a scalable monorepo architecture, containing:

- **`apps/api`**: Hono API for Cloudflare Workers
- **`apps/seller-mobile`**: React Native mobile app with Expo
- **`packages/types`**: Shared type definitions and validation schemas
- **Infrastructure**: Docker Compose for local development

## Quick Start

### Prerequisites

- [Node.js v22 LTS](https://nodejs.org/) (managed via NVM)
- [PNPM](https://pnpm.io/) (managed via Corepack)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Cursor Editor](https://cursor.com/) (recommended for multi-root workspace)

```bash
# Install Node.js v22 LTS via NVM
nvm install 22 --lts
nvm alias default node

# Enable Corepack for PNPM
corepack enable
```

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

# Start individual services:
pnpm dev:api            # Start Hono API development server
pnpm dev:seller-mobile  # Start Expo development server

# Stop infrastructure
pnpm dev:down
```

### Cloudflare Tunnel

We use Cloudflare Tunnel to expose our local development environments over a public DNS. This is required for:

- Testing on mobile devices and simulators outside our local network
- Enabling webhooks or third-party integrations that require a public endpoint

#### Setup Tunnels

1. Create a DNS `A record` for the domain `redbag.dev`:

   | Type | Name | Value     | Proxy | TTL  |
   | ---- | ---- | --------- | ----- | ---- |
   | A    | @    | 192.0.2.1 | ✅    | Auto |

2. **Install Cloudflare CLI**  
   [Cloudflare Tunnel CLI installation guide](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/do-more-with-tunnels/local-management/create-local-tunnel/)

3. **Authenticate with Cloudflare**

   ```bash
   cloudflared login
   ```

4. **Create the Tunnel**

   ```sh
   cloudflared tunnel create --cred-file ~/.cloudflared/redbag-dev.json redbag-dev
   ```

5. **Create Tunnel Routes**

   Create four DNS CNAME records to the tunnel:

   ```bash
   cloudflared tunnel route dns redbag-dev www.redbag.dev
   cloudflared tunnel route dns redbag-dev seller.redbag.dev
   cloudflared tunnel route dns redbag-dev api.redbag.dev
   cloudflared tunnel route dns redbag-dev media-cdn.redbag.dev
   ```

6. **Configure Tunnel Routes**

   Take a look into `cloudflared.yaml`:

   ```yaml
   tunnel: redbag-dev
   credentials-file: ~/.cloudflared/redbag-dev.json

   ingress:
     - hostname: www.redbag.dev # <- Consumer app (SvelteKit)
       service: http://localhost:5173
     - hostname: seller.redbag.dev # <- Seller app (SvelteKit)
       service: http://localhost:5174
     - hostname: api.redbag.dev # <- Hono API (Wrangler)
       service: http://localhost:8787
     - hostname: media-cdn.redbag.dev # <- MinIO API
       service: http://localhost:9000
     - service: http_status:404 # <- Fallback
   ```

7. **Redirect redbag.dev → www.redbag.dev**
   - Open to Cloudflare dashboard for `redbag.dev`
   - Go to `Rules` and create a new `Redirect Rule`.
   - Name it `Redirect redbag.dev → www.redbag.dev`.
   - Select `Wildcard pattern` with request URL `https://redbag.dev/*` and target URL `https://www.redbag.dev/${1}` with 301 status code.

8. **Bypass Cache**
   - Go to `Rules` and create a new `Cache Rule`.
   - Name it `Bypass cache for dev websites`.
   - Use custom filter expression when:
     - `Hostname` `equals` to `www.redbag.dev` OR
     - `Hostname` `equals` to `seller.redbag.dev`
   - Then `Bypass cache`. Also set `Browser TTL` to `Bypass cache`.

9. **Run Tunnel:**

   ```sh
   pnpm dev:tunnel
   ```

### Development Workflow

Keep the tunnel running on a dedicated terminal. And for development, use tmux to split our terminal and run both API and Expo servers simultaneously:

- **Top pane**: Run `pnpm dev:api` for the Hono API server
- **Bottom pane**: Run `pnpm dev:seller-mobile` for the Expo development server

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
lalbag/                   # Monorepo
├── apps/
│   ├── api/              # Hono API for Cloudflare Workers
│   └── seller-mobile/    # React Native mobile app with Expo
├── packages/
│   └── types/            # Shared type definitions and validation schemas
├── scripts/              # Development scripts
├── compose.yaml          # Docker services
├── drizzle.config.ts     # Drizzle configuration
├── turbo.json            # Build system configuration
└── package.json          # Root dependencies & scripts
```

## 🐳 Local Services

The development environment includes:

- **Wrangler Server**: Local dev server for Cloudflare Worker (localhost:8787)
- **PostgreSQL 17**: Main database (localhost:5432)
- **Neon Proxy**: Enables Neon serverless driver with local PostgreSQL (localhost:4444)
- **MinIO**: Object storage (localhost:9000, Console: localhost:9001)

## 📚 Documentation

- [API Documentation](apps/api/README.md)
- [Authentication Guide](apps/api/docs/auth.md)
- [SMS Provider Guide](apps/api/docs/sms.md)
