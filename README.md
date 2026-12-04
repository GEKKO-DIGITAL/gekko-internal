# gekko-internal

Internal company portal for Gekko Digital — project management, employee tracking, leads, clients, finance, and GitHub activity in one place.

## Stack

- **Frontend**: Next.js 14+ (App Router) · shadcn/ui · Tailwind CSS · TanStack Query · Zustand
- **Backend**: Node.js · Express · GCP Cloud Run
- **Database**: Firestore
- **Auth**: Firebase Auth (Google SSO)
- **Monorepo**: pnpm workspaces · Turborepo

## Getting started

```bash
# Install dependencies
pnpm install

# Start all apps in dev mode
pnpm dev

# Run tests
pnpm test

# Lint
pnpm lint
```

## Apps

| App        | Description      | Port |
| ---------- | ---------------- | ---- |
| `apps/web` | Next.js frontend | 3000 |
| `apps/api` | Express backend  | 4000 |

## Packages

| Package              | Description                              |
| -------------------- | ---------------------------------------- |
| `packages/schemas`   | Shared Zod validation schemas            |
| `packages/constants` | Feature keys, status enums               |
| `packages/ui`        | shadcn/ui primitives                     |
| `packages/config`    | Shared ESLint, Prettier, Tailwind config |

## Docs

- [SRS](./docs/SRS.md)
- [Technical Design](./docs/TECHNICAL.md)
