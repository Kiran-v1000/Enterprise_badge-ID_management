# EBIMS — Delivery Roadmap

## ✅ Phase 1 — Foundation & Vertical Slice (complete)
- Monorepo-free `client/` + `server/` + `docs/` TypeScript scaffold
- Prisma schema for the **full** enterprise model (17+ entities)
- Auth: JWT access + rotated refresh tokens, httpOnly cookie, `/me`
- RBAC: roles → permissions, route guards, seeded role matrix
- Executive Dashboard: 8 KPIs + 4 animated Recharts visualisations
- Employee directory + issue-badge action
- Badge Management: list, detail, QR + barcode artifacts, PDF print,
  lifecycle (activate/deactivate/lost/revoke/reissue) + timeline
- Identity Verification (signed-QR validation against live record)
- Premium UI: glassmorphism, dark/light, command palette, page transitions,
  skeletons, animated sidebar, toasts
- Hardening: helmet, CORS allow-list, rate limit, Zod validation, audit log

## ▶ Phase 2 — People & Workflow
- **Contractor Management:** temporary badges, contract duration, auto-expiry job
- **Visitor Management:** registration, host approval, photo capture, QR check-in/out
- **Approval Workflow Engine:** request → manager → security → HR → print queue,
  Kanban board, notification fan-out

## ▶ Phase 3 — Printing, Access & Security
- **Printing Center:** template builder, front/back preview, bulk PDF, print queue
- **Access Management:** zones, floor/building/time-based access, emergency override
- **Security Module:** lost/stolen reporting, instant blocking, incident log, scan logs

## ▶ Phase 4 — Insight & Administration
- **Reports:** inventory, expiry, visitor, contractor, audit, security (CSV/Excel/PDF)
- **Administration:** users, roles, permissions, departments, buildings, policies,
  notification settings, badge templates, system settings
- **Platform:** real-time notifications (WebSocket), S3 photo upload, Entra ID SSO,
  background jobs (auto-expiry, reminders), Docker + CI/CD

## Build pattern for each new module
`prisma model (exists)` → `repository` → `service` → `controller` → `route` (register in
`routes/index.ts`) → `api/<module>Api.ts` → `pages/<Module>` (register in `AppRoutes.tsx`)
→ nav entry already present in `config/navigation.ts`.
