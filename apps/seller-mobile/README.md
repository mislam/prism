# Lalbag Seller Mobile App

Mobile seller dashboard for Lalbag's e-commerce marketplace. Built with Expo, React Native, TypeScript, and NativeWind, providing Bangladeshi vendors with tools to manage products, orders, and business analytics on the go.

> **Part of Lalbag Monorepo** - This mobile app connects to the [Lalbag Hono API](../api) for all backend operations.

## Development Setup

### Prerequisites

- **Monorepo setup** - Run from workspace root, not this directory
- Docker Desktop (for local API services)
- Node.js with PNPM (workspace manager)
- iOS and Android devices for testing

### Quick Start

```sh
# From monorepo root
pnpm install

# Start API dev server
pnpm dev:api

# Start Expo dev server (new terminal)
pnpm dev:seller-mobile
```

### Dev Client Setup (One-time)

This project uses a **custom Expo Dev Client** to support features like secure storage, and native modules. Expo Go will **not work**.

**Why Dev Client?**

- Native features not available in Expo Go (e.g. MMKV secure storage)
- Provides a development environment **very close to production**
- Allows **live reload**, like Expo Go (after initial build)

```sh
# Build and install Dev Client on a device
pnpm setup:ios      # for iOS device
pnpm setup:android  # for Android device
```

**When to rebuild?**

Only if we:

- Install/remove native packages (`pnpm install` or `npx expo install`)
- Modify `app.json` config related to native behavior
- Upgrade Expo SDK or switch runtime environments

Otherwise, no rebuild needed — continue using `pnpm dev`.

## Application Stack

- **Frontend:** React Native, Expo, TypeScript
- **Styling:** NativeWind v4 (Tailwind for React Native)
- **Navigation:** Expo Router (file-based)
- **Backend:** Connects to Lalbag [Hono API](../api)
- **State Management:** React Context + Custom Hooks

## Project Structure

```
├── src/                  # Source code
│   ├── screens/          # Expo Router pages (file-based routing)
│   │   ├── (public)/     # Unauthenticated routes (login, register)
│   │   └── (protected)/  # Authenticated routes with guard protection
│   ├── components/       # Reusable UI components
│   ├── contexts/         # React contexts (auth only)
│   ├── guards/           # Route protection components
│   ├── hooks/            # Custom React hooks (profile management)
│   ├── services/         # API client & external service integrations
│   ├── styles/           # Global styles and themes
│   ├── utils/            # Utility functions
│   ├── constants/        # App constants & API endpoints
│   └── types/            # TypeScript type definitions (shared with API)
│
├── assets/
│   ├── expo/             # Expo build assets (icons, splash, etc.)
│   ├── images/           # Runtime images, illustrations
│   ├── icons/            # Runtime SVG icons, component icons
│   ├── fonts/            # Custom fonts (if any)
│   └── data/             # JSON files, mock data
│
├── app.json              # Expo configuration
├── tailwind.config.js    # Tailwind configuration
├── babel.config.js       # Babel configuration
├── metro.config.js       # Metro bundler configuration
├── eslint.config.js      # ESLint configuration
└── tsconfig.json         # TypeScript configuration
```

## Architecture Patterns

**API Integration** - All backend calls routed through `src/services/api.ts` to Hono API  
**File-based Routing** - Route groups for public/protected with nested layouts  
**Type Safety** - Shared TypeScript types with API layer

**Path Aliases:** Use `@/*` for `./src/*` imports  
Example: `import { Button } from '@/components/ui'`

## Troubleshooting

**API Connection Issues:**

- Ensure Hono API is running (`pnpm dev:api`)
- Check network connectivity between mobile device and development machine
- Verify API base URL in environment configuration

**Dev Client won't connect:**

- Ensure phone/device is on same network as development machine
- Use `pnpm clean` to reset native build cache

**Need to rebuild Dev Client:**

- After installing native packages
- After modifying `app.json`
- After upgrading Expo SDK

## Related Apps

- **[Lalbag API](../api)** - Hono-based backend API
