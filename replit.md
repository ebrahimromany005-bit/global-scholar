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

- `artifacts/api-server` (Express 5) — REST API for opportunities, countries, applications, documents, saved items, resources, chatbot, stats. Guest mode via `clientId` (header/query). Bilingual content (EN + AR fields).
- `artifacts/scholar-guide` (React + Vite) — **Global Scholar & Migration Guide**. Bilingual (Arabic RTL + English LTR) browser for scholarships and migration programs. Pages: Home, Search, OpportunityDetail, Applications (Kanban), Documents, Map (country grid), Calendar, Resources, ResourceDetail, Chat (ScholarBot), Profile, Notifications. Uses wouter v3 for routing, recharts for stats, framer-motion, lucide-react icons. Theme: deep navy + gold + teal. Fonts: Tajawal (AR), Inter (EN), Playfair Display (display).
- `artifacts/mockup-sandbox` — design preview server.

### Data
- DB seeded via `pnpm --filter @workspace/scripts run seed`: 19 countries, 20 opportunities, 6 resources.

### Frontend conventions
- `useT()` from `src/lib/i18n.tsx` for translations (`STRINGS` dict + `pickLocalized`/`pickLocalizedArray` for object fields).
- `useClientId()` / `useInterests()` from `src/hooks/useClientId.ts` (localStorage-backed).
- Wouter v3 Link does **not** accept nested `<a>` children — pass className/data-testid directly to `<Link>`.
- React Query options must include `queryKey` (use generated `getXxxQueryKey()` helpers from `@workspace/api-client-react`).
