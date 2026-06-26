# EBIMS — Architecture

## Overview
EBIMS is a two-tier TypeScript application: a React 19 SPA (`client/`) talking to an
Express + Prisma REST API (`server/`) backed by PostgreSQL. The layout follows the
canonical project-structure standard (api → services → components on the client;
controllers → services → repositories → Prisma on the server).

```
┌────────────────────┐      HTTPS / JWT       ┌─────────────────────────┐
│   React 19 SPA      │ ───────────────────▶  │   Express REST API       │
│  (Vite, Tailwind,   │  Bearer access token  │  controllers → services  │
│   TanStack Query,   │ ◀───────────────────  │  → repositories → Prisma │
│   Zustand, Framer)  │   httpOnly refresh     └───────────┬─────────────┘
└────────────────────┘       cookie                        │
                                                            ▼
                                                  ┌──────────────────┐
                                                  │   PostgreSQL     │
                                                  └──────────────────┘
```

## Backend layering (strict separation of concerns)
1. **Routes** (`src/routes`) — wire HTTP verbs to controllers, attach `authenticate`,
   `requirePermission`, and Zod `validate` middleware. No logic.
2. **Controllers** (`src/controllers`) — translate HTTP ⇄ service calls, shape the
   response envelope, emit audit events. No business rules.
3. **Services** (`src/services`) — business logic & orchestration (badge lifecycle,
   QR signing, PDF rendering, dashboard aggregation). Throw `ApiError`.
4. **Repositories** (`src/repositories`) — the only layer that touches Prisma. All
   queries (filters, pagination, includes) live here.
5. **Prisma** (`prisma/schema.prisma`) — the data model & migrations.

Cross-cutting: `middlewares/` (auth, RBAC, validation, error), `utils/`
(JWT, password, logger, ApiError, response envelope), `config/` (env, Prisma client).

## Security model
- **Auth:** short-lived JWT access token (15 m) + opaque, rotated refresh token stored
  server-side and delivered as an httpOnly cookie. Refresh rotation revokes the prior token.
- **RBAC:** Roles → Permissions (many-to-many). `requirePermission('badge:create')`
  guards each route; `ADMIN` holds the `*` wildcard.
- **Badge identity:** each badge embeds an HMAC-signed payload (`base64url.signature`).
  Verification re-derives the signature *and* checks the live record's status/expiry —
  so a copied QR for a revoked badge fails.
- **Hardening:** helmet, CORS allow-list, rate limiting, Zod input validation on every
  mutating route, Prisma parameterised queries (no raw SQL), audit log on every action.

## Frontend architecture
- **State:** server state via TanStack Query (caching, dedup, optimistic-ready);
  client/UI state via Zustand stores (`authStore`, `themeStore`, `uiStore`).
- **Auth flow:** axios request interceptor attaches the access token; a single-flight
  response interceptor transparently refreshes on 401 and retries.
- **Design system:** Tailwind tokens (HSL CSS variables) drive light/dark; glass panels,
  soft shadows, Framer Motion page/stagger transitions, command palette (⌘K), skeletons.
- **Routing:** lazy-loaded routes behind `ProtectedRoute`; module shell via `MainLayout`.

## Extensibility
Each remaining module (Contractor, Visitor, Approvals, Printing, Access, Security,
Reports, Admin) adds: a Prisma model (already present), a repository, a service, a
controller, a route file registered in `routes/index.ts`, and a page under
`pages/<Module>` registered in `AppRoutes.tsx`. No architectural changes required.
