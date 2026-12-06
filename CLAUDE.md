# CLAUDE.md

## Project Overview
Monorepo: ATS (Applicant Tracking System) with separate `frontend/` and `backend/` apps.

## Tech Stack

**Backend** (`backend/`)
- Node.js + Express 5 + TypeScript (strict, CommonJS, ES2020 target)
- Prisma 6 ORM with PostgreSQL 15
- ts-node-dev for hot-reload in dev

**Frontend** (`frontend/`)
- Angular 22 (Standalone components, Zoneless, SSR via `@angular/ssr` + Express 5), TypeScript (strict)
- Tailwind CSS 4, `@lucide/angular`, Vitest, `angular-eslint`

## Running Locally

```bash
# Start PostgreSQL via Docker
cd backend && docker-compose up -d

# Backend dev server (port 4000)
cd backend && npm run dev

# Frontend dev server (port 3000)
cd frontend && npm run dev
```

## Build & Test

```bash
# Backend
npm run build    # tsc → dist/
npm run start    # node dist/index.js
npm run test     # build + Node native test runner

# Frontend
npm run dev      # Angular dev server on port 3000 (proxies /api/v1 → localhost:4000)
npm run build    # Angular production browser + SSR build (dist/frontend/)
npm run start:ssr # Run built SSR Express server (port 3000)
npm run test     # Vitest unit tests (npx ng test --watch=false)
npm run lint     # Angular ESLint
```

## Conventions

**Backend file naming** (in `src/modules/<feature>/`):
- `<entity>.controller.ts` / `.service.ts` / `.routes.ts` / `.validation.ts` / `.test.ts`
- Middleware: kebab-case (e.g., `error-handler.ts`, `security-headers.ts`)

**Naming patterns:**
- Handlers: `create<Entity>Handler`, `list<Entity>Handler`
- Services: verb + noun (`createJd`, `listJds`)
- Validation: `validate<Entity><Action>` returning typed input
- Constants: SCREAMING_SNAKE_CASE
- DB: snake_case tables/columns mapped via Prisma `@map()`; TypeScript uses camelCase

**Frontend** (Angular Standalone + SSR):
- Core services/guards: `src/app/core/` (e.g., `core/auth/auth.service.ts`, `core/auth/auth.guards.ts`)
- Shared UI components: `src/app/shared/components/` (kebab-case folders, selector prefix `app-`)
- Feature routes/views: `src/app/features/` (`home/`, `login/`, `admin/`)
- SSR routes & Express auth handlers: `src/app/app.routes.server.ts` and `src/server.ts`

**API shape:**
- Base path: `/api/v1`
- Success: `{ data: ..., requestId: "uuid" }`
- Error: `{ error: { code, message, details }, requestId }`

## Key Config
- Backend env: `PORT=4000`, `DATABASE_URL=postgresql://appuser:apppass@postgres:5432/appdb`
- Prisma Studio: port 5555 (via docker-compose)
- CORS origin: `CORS_ORIGIN` env var (default `*`)
