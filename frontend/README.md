# TriageList Frontend

Angular 22 application (standalone components, zoneless change detection, `@angular/ssr` with Express 5, and Tailwind CSS v4).

## Scripts

```bash
# Development server (port 3000, proxies /api/v1 -> http://localhost:4000)
npm run dev

# Production browser + SSR build (outputs to dist/frontend/)
npm run build

# Run production SSR server (port 3000 by default, override via PORT)
# Note: localhost and 127.0.0.1 are allowed in angular.json; pass extra deployment hosts via NG_ALLOWED_HOSTS
npm run start:ssr

# Unit tests (Vitest)
npx ng test --watch=false

# Lint
npm run lint
```

## Routes

- `/` — Public landing page (`Home`) with early access form and repository contributors
- `/login` — Admin login page (`Login`, protected by `guestGuard` + SSR redirect when signed in)
- `/admin/dashboard` — Admin dashboard (protected by `authGuard` + SSR redirect)
- `/admin/upload` — Resume upload workspace placeholder
- `/admin/profile` — Admin profile page

## Prototype Auth & Backend Proxy

- Prototype login credentials: `admin@example.com` / `123456`
- Auth endpoints handled by the Angular SSR Express server (`src/server.ts`):
  - `POST /api/login` — sets `HttpOnly` `auth=true` cookie
  - `POST /api/logout` — clears `auth` cookie
  - `GET /api/auth/session` — returns `{ authenticated: boolean }`
- Backend API requests under `/api/v1` are configured in `proxy.conf.json` to forward to `http://localhost:4000` during `ng serve`, and `src/environments/environment.ts` exposes `apiBaseUrl: '/api/v1'`.
