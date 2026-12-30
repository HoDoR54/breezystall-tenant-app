# BreezyStall Tenant App

Mobile-first React PWA for BreezyStall tenant users. It authenticates against `breezystall-backend` and calls tenant-scoped APIs under `/api/v1/tenant/**`.

## Prerequisites

- Node.js 22+ (the Dockerfile uses `node:22-alpine`)
- `breezystall-backend` running locally, or another reachable backend origin
- For local backend development: backend Postgres/dev DB running (`make docker-up` in `../breezystall-backend`)

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

`VITE_API_BASE_URL` controls the backend origin:

- **Empty (default):** same-origin `/api/v1` requests. `npm run dev` proxies `/api` to `http://localhost:8080`; the infra nginx proxy also forwards `/api` to the backend.
- **Set to an origin:** calls go directly to `${VITE_API_BASE_URL}/api/v1`, e.g. `http://localhost:8080`. Use this only when the app is not behind a proxy that forwards `/api`.

## Commands

- `npm run dev` — Vite dev server with `/api` proxy and PWA dev support
- `npm run build` — `tsc -b && vite build`
- `npm run typecheck` — TypeScript only
- `npm run lint` — Oxlint
- `npm run preview` — preview the production build

## Architecture

- React 19 + TypeScript + Vite + Tailwind CSS v4
- Routing: `react-router-dom` (`src/app/router.tsx`)
- Server state: TanStack Query v5 (`src/lib/queryClient.ts`)
- Client/auth state: Zustand with `persist` → localStorage (`src/features/auth/store.ts`)
- PWA: `vite-plugin-pwa` with Workbox app-shell caching (`vite.config.ts`)
- Feature code lives under `src/features/<domain>/`; shared app code lives in `src/app`, `src/lib`, `src/layouts`, and `src/pages`.

## Auth and API

- Login uses `tenantSlug` + email + password against `/api/v1/tenant/auth/login`.
- Access tokens are short-lived; refresh tokens rotate on every refresh. `src/lib/api.ts` serializes refresh calls and retries one 401.
- The landing site can hand off an authenticated session through a URL fragment; `src/features/auth/handoff.ts` consumes it once on `/login`.
- Two-factor login challenges are supported by the login page and auth API types.
- Public `/forgot-password` and `/reset-password` pages consume the backend reset flow; reset links include `tenantSlug` + `token` query params.
- `/profile` shows account state from `/tenant/auth/me`, supports self-service change-password (revokes refresh tokens → re-login), and manages opt-in 2FA enrollment (email code or authenticator app) and disable.
- `/tenant/auth/me` refreshes the stored user/permissions on protected routes.

Shared response types are in `src/lib/types.ts`:

- `ApiResponse<T>` for normal `{success, message?, data, timestamp}` bodies
- `PageResponse<T>` / `PageParams` for paginated endpoints
- `ApiError` / `ApiErrorBody` for backend `{errorCode, message, validationErrors?}` errors — branch on `errorCode`, not `message`

## Permissions and navigation

- Tenant permissions arrive in the JWT and are exposed on `AuthUser.permissions`.
- Use `useHasPermission()` / `usePermissions()` from `src/features/auth/hooks.ts` for logic.
- Use `<Can permission="...">` from `src/features/auth/Can.tsx` for inline UI.
- Use `<RequirePermission permission="...">` from `src/app/RequirePermission.tsx` for route-level guards.
- Navigation is config-driven by `src/app/navigation.ts`. Add an item there when a page should appear in the sidebar/bottom nav; set `permission` to hide it from users without access and `badgeKey` when a count should render.

## Backend contract

Backend conventions and endpoint details live in `../breezystall-backend/AGENTS.md`. Tenant endpoints are served by the tenant security chain and resolve the tenant from the JWT `tenantId` claim — do not send tenant IDs as request parameters.

## Deployment

`Dockerfile` builds the static Vite app and serves it with nginx. In `../breezystall-infra`, the tenant app is exposed through nginx on `TENANT_PORT` (default `8082`) with `/api/` proxied to the backend, so keep `VITE_API_BASE_URL` empty for same-origin production builds.
