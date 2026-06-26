# EBIMS — API Reference

Base URL: `http://localhost:5050/api`
All responses use the envelope `{ success, message, data, meta? }`.
Authenticated routes require `Authorization: Bearer <accessToken>`.

## Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | – | Email + password → `{ user, accessToken }`; sets refresh cookie |
| POST | `/auth/refresh` | cookie | Rotates refresh token → new `{ user, accessToken }` |
| POST | `/auth/logout` | – | Revokes refresh token, clears cookie |
| GET  | `/auth/me` | ✔ | Current user profile + permissions |

## Dashboard
| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/dashboard/summary` | `dashboard:read` | KPIs + status/type distributions + 12-month issuance trend + department analytics |

## Employees
| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/employees` | `employee:read` | Paginated list (`page,pageSize,search,departmentId,isActive`) |
| GET | `/employees/:id` | `employee:read` | Single employee + badges |
| POST | `/employees` | `employee:create` | Create employee |
| PATCH | `/employees/:id` | `employee:update` | Update employee |
| DELETE | `/employees/:id` | `employee:delete` | Soft-delete (deactivate) |

## Badges
| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/badges` | `badge:read` | Paginated list (`search,status,type`) |
| GET | `/badges/:id` | `badge:read` | Badge + history timeline |
| GET | `/badges/:id/artifacts` | `badge:read` | `{ qr, barcode }` data URLs |
| GET | `/badges/:id/pdf` | `badge:print` | Print-ready badge PDF (CR80) |
| POST | `/badges` | `badge:create` | Issue badge for an employee |
| POST | `/badges/:id/reissue` | `badge:create` | Revoke + issue replacement |
| PATCH | `/badges/:id/status` | `badge:update` | Change status (ACTIVE/LOST/REVOKED…) + history |
| POST | `/badges/verify` | – (public) | Validate a signed QR payload |

## Conventions
- **Pagination:** `meta = { page, pageSize, total, totalPages }`.
- **Errors:** `{ success:false, message, details? }` with proper HTTP status
  (400 validation, 401 auth, 403 RBAC, 404 not-found, 409 conflict).
- **Validation:** every mutating route validates body/query/params with Zod.
