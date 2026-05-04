# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### PermitRoute AI (`artifacts/permit-route`)
- **Type**: React + Vite frontend-only demo
- **Preview path**: `/`
- **Description**: Truck permit automation platform demo with 14 screens, all fake/in-memory data
- **State management**: Zustand (`src/data/fakeData.ts`)
- **Routing**: wouter
- **Pages**: Login, Dashboard, Trips, New Trip Wizard (9-step), Trip Detail, Annual Permits, Equipment, Company Profile, RPA Jobs, RPA Job Monitor, Documents, AI Route Analysis, Admin Dashboard, Settings
- **Key files**:
  - `src/data/fakeData.ts` — all fake data (trips, permits, equipment, RPA jobs) via Zustand store
  - `src/components/layout/AppLayout.tsx` — sidebar navigation layout
  - `src/components/ui/status-badge.tsx` — colored status badge component
  - `src/pages/` — all 14 page components

### API Server (`artifacts/api-server`)
- **Type**: Express API server
- **Preview path**: `/api`
- **Description**: Backend API (minimal, not used by PermitRoute AI demo)
