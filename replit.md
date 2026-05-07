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
  - `src/data/fakeData.ts` — all fake data (trips, permits, equipment, RPA jobs) via Zustand store; includes `addTractor` / `addTrailer` actions; Equipment type has `axles[]`, `vin`, `year`, `licenseState`, `serialNumber`
  - `src/components/layout/AppLayout.tsx` — sidebar nav + NotificationBell (custom dropdown, NOT Radix Popover) + SupportFormModal (submit to edwardrawsone@gmail.com, fake success toast)
  - `src/components/ui/status-badge.tsx` — colored status badge component
  - `src/pages/NewTrip.tsx` — 9-step wizard: Trip Info (Load Pro ID auto-gen, permit type checkboxes), Pickup & Delivery, Equipment (searchable combos, Add Tractor/Trailer modals), Load (no Trailer Type/Loading Config, Load Description required), Axle (Legal Load checkbox, auto-populate from equipment), Dimensions, States (checkboxes + map placeholder + route table), Coverage, Review
  - `src/pages/Equipment.tsx` — Tractors/Trailers tabs with axle summary, Add Tractor/Trailer modals, View Axles modal

## Architecture decisions
- No Radix Popover — causes "Invalid hook call / useMemo null" due to duplicate React; use custom dropdown with `useRef` + `mousedown` event for dismissal instead
- Searchable equipment combos: custom Input + filtered list pattern (no cmdk/Radix Command) for same reason
- `Equipment as EquipmentItem` alias in Equipment.tsx to avoid name clash with the default export page function
- All fake data is in-memory Zustand; no network calls in the demo

## Gotchas
- Bare `>` in JSX text causes Vite transform errors — use `{">"}` or rephrase
- Do NOT use `wouter` `<Link>` with nested `<a>` elements
- New Trip wizard: all step state is lifted to parent `NewTrip` component; steps receive `formData` + `update` props
- Equipment page imports the type as `EquipmentItem` to avoid duplicate declaration conflict

### API Server (`artifacts/api-server`)
- **Type**: Express API server
- **Preview path**: `/api`
- **Description**: Backend API (minimal, not used by PermitRoute AI demo)
