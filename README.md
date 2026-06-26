# EBIMS — Enterprise Badge & Identity Management System

A production-grade, multi-branch badge and identity platform for enterprises: employee /
contractor / visitor badge lifecycle, RBAC, approval workflows, QR/Barcode identity
verification, dynamic PDF badge printing, access logs, and an executive analytics dashboard.

> **Status:** Foundation / Vertical Slice — Auth + RBAC + Executive Dashboard + Employee
> Badge Management (DB → API → QR/PDF → premium UI) are complete and runnable. The remaining
> modules (Contractor, Visitor, Approval Workflow, Printing Center, Access, Security, Reports,
> Administration) are scaffolded to drop into the same layered pattern.

## Tech Stack

| Layer        | Technology                                                                 |
|--------------|----------------------------------------------------------------------------|
| Frontend     | React 19, TypeScript, Vite, TailwindCSS, shadcn-style UI, Framer Motion, GSAP, TanStack Query, Zustand, React Hook Form, Zod, React Router |
| Backend      | Node.js, Express, TypeScript, Prisma ORM                                    |
| Database     | PostgreSQL                                                                  |
| Auth         | JWT access + refresh tokens, RBAC (roles → permissions), Entra ID ready    |
| Identity     | QR code + Barcode generation, dynamic PDF badge rendering                   |
| Charts       | Recharts                                                                    |

## Project Structure

```
ebims/
├── client/        # React 19 + TypeScript frontend (premium UI)
├── server/        # Node.js + Express + TypeScript + Prisma backend
├── docs/          # Architecture, API, and data-model documentation
└── README.md
```

The internal layout of `client/` and `server/` follows the canonical project-structure
standard (api → services → components/pages on the client; controllers → services →
repositories → prisma on the server).

## Quick Start

### Prerequisites
- Node.js >= 20
- PostgreSQL >= 14

### 1. Backend

```bash
cd server
cp .env.example .env          # then set DATABASE_URL + JWT secrets
npm install
npm run prisma:generate
npm run prisma:migrate         # creates schema
npm run seed                   # roles, permissions, demo admin, sample data
npm run dev                    # http://localhost:5050
```

### 2. Frontend

```bash
cd client
cp .env.example .env           # VITE_API_URL=http://localhost:5050/api
npm install
npm run dev                    # http://localhost:5173
```

### Demo Login
```
admin@ebims.io / Admin@123
```

## Documentation
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design & layering
- [`docs/API.md`](docs/API.md) — REST endpoints
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) — Prisma schema & relationships
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — module build sequence

## License
Proprietary — internal enterprise use.
