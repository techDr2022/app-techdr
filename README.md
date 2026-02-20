# TechDr

Monorepo with Expo React Native mobile app and Next.js backend.

## Structure

- `apps/mobile` - Expo React Native app (expo-router)
- `apps/web` - Next.js App Router + Prisma + PostgreSQL
- `packages/shared` - Zod schemas + shared types

## Setup

```bash
# Install dependencies
pnpm install

# Copy env files
cp apps/web/.env.example apps/web/.env
cp apps/mobile/.env.example apps/mobile/.env

# Configure DATABASE_URL in apps/web/.env
# Run migrations and seed
cd apps/web && pnpm db:push && pnpm db:seed
```

## Commands

```bash
# Install dependencies
pnpm install

# Run web + mobile dev (parallel)
pnpm dev

# Run web only
pnpm web:dev

# Run mobile only
pnpm mobile:dev

# Run mobile on iOS Simulator (macOS)
pnpm mobile:ios
```

## iOS Simulator

1. Start the web backend: `pnpm web:dev` (or `pnpm dev`)
2. In another terminal: `pnpm mobile:ios`
3. Press `i` in the Expo terminal to open iOS Simulator, or it may open automatically

**Note:** For physical device testing, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to your machine's local IP (e.g. `http://192.168.1.x:3000`).
