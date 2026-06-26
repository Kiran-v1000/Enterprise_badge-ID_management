# EBIMS — Data Model

Source of truth: [`server/prisma/schema.prisma`](../server/prisma/schema.prisma).

## Core entities & relationships
- **User** ‹n›—‹1› **Role** ‹n›—‹n› **Permission** (via `RolePermission`) — RBAC.
- **User** ‹1›—‹n› **RefreshToken** — rotated session tokens.
- **Employee** ‹n›—‹1› **Department**, ‹n›—‹1› **Company**, optional ‹1›—‹1› **User**.
- **Badge** belongs to exactly one holder: **Employee** | **Contractor** | **Visitor**.
- **Badge** ‹1›—‹n› **BadgeHistory** — immutable lifecycle audit per badge.
- **Badge** ‹n›—‹1› **BadgeTemplate** — print layout (JSON).
- **BadgeRequest** ‹1›—‹n› **ApprovalStep** — manager → security → HR workflow.
- **AccessLog** links **Badge** + **Location** with `GRANTED`/`DENIED` result.
- **AuditLog** records every actor action across the system.
- **Building** ‹1›—‹n› **Location**, ‹n›—‹1› **Company** — multi-branch org tree.

## Enums
`BadgeType` (EMPLOYEE, CONTRACTOR, VISITOR, TEMPORARY) ·
`BadgeStatus` (ACTIVE, EXPIRED, LOST, STOLEN, DEACTIVATED, PENDING, REVOKED) ·
`RequestStatus` (DRAFT → PENDING_MANAGER → PENDING_SECURITY → PENDING_HR → APPROVED/REJECTED → PRINTED) ·
`EmploymentType`, `RequestType`, `AccessResult`, `NotificationType`, `VisitStatus`.

## Conventions
- **Soft delete:** key entities carry `deletedAt`; repositories filter `deletedAt: null`.
- **Identifiers:** `cuid()` primary keys; human-facing codes (`employeeCode`,
  `badgeNumber`, request `reference`) are unique and indexed.
- **Indexes:** status/type/foreign-key/temporal columns indexed for dashboard & list
  performance (avoids N+1 and full scans).
- **Signed QR:** `Badge.qrPayload` stores `base64url(body).hmacSignature`; it is unique
  and the lookup key for verification.

## Seed data
`npm run seed` provisions: permission catalogue, 5 roles, 3 demo users, 1 company,
5 departments, 1 building + location, 24 employees with status-varied badges spread
across 12 months (for the trend chart), plus sample contractor & visitor.
