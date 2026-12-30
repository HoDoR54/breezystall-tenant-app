# AGENTS.md

React 19 / TypeScript tenant app (Vite 8, Tailwind v4, PWA) for BreezyStall tenants. Talks to `breezystall-backend` (`../breezystall-backend`, Spring Boot) — backend conventions live in its `AGENTS.md`.

## Commands

- Dev server: `npm run dev` — expects `.env` (copy from `.env.example`). With `VITE_API_BASE_URL` empty, Vite proxies `/api` to `http://localhost:8080`.
- Build: `npm run build` (`tsc -b && vite build`) — typecheck is part of the build; run it before claiming work done.
- Typecheck only: `npm run typecheck`.
- Lint: `npm run lint` (Oxlint).
- Preview: `npm run preview`.

## Architecture

- Entry: `src/main.tsx` → `src/App.tsx` → `src/app/router.tsx`. `ProtectedRoute` is the auth gate; `DashboardLayout` is the authenticated shell.
- Feature folders under `src/features/<domain>/` (`api.ts`, `hooks.ts`, `store.ts`, `pages/`); shared app code in `src/app`, `src/lib`, `src/layouts`, and `src/pages`. Path alias `@/` is **not** configured — use relative imports.
- Server state is `@tanstack/react-query` v5; import the shared `queryClient` from `src/lib/queryClient.ts`.
- Client/auth state is `zustand` v5 with `persist` → localStorage (`src/features/auth/store.ts`). Tokens are stored client-side; backend sets no cookies.
- PWA is enabled by `vite-plugin-pwa` (`registerSW` in `main.tsx`). Workbox caches the app shell/assets, not API responses.

## Auth & API

- Backend base URL: `VITE_API_BASE_URL` empty means same-origin `/api/v1` (Vite proxy in dev, infra nginx in deployed stacks); set it to a backend origin only when no proxy forwards `/api`.
- Tenant auth endpoints live under `/api/v1/tenant/auth/**`. Login requires `tenantSlug`; the tenant is resolved from the JWT `tenantId` claim, never sent as a tenant parameter.
- Access token ~15 min, refresh token rotates on every use. `src/lib/api.ts` attaches the bearer token, single-flights refresh, retries one 401, and clears state → `/login` on refresh failure.
- `ProtectedRoute` calls `/tenant/auth/me` when the stored user is missing and waits for it before rendering permission-dependent UI.
- `AuthUser.mustChangePassword` (from `/me`/login) marks temporary-password accounts. `ProtectedRoute` redirects those users to `/change-password` (`ForcePasswordChangePage`); the backend rejects their tokens on every non-auth endpoint until the password is changed. On success all sessions are revoked server-side, so the page clears state and returns to `/login?passwordChanged=1`.
- The landing site can hand off a session via URL fragment; `features/auth/handoff.ts` consumes it once on `/login`.
- Shared types are in `src/lib/types.ts`: `ApiResponse<T>`, `PageResponse<T>`/`PageParams`, `ApiError`/`ApiErrorBody`. Backend errors are un-enveloped — branch on `errorCode`, never `message`.

## Permissions & navigation

- `AuthUser.permissions` comes from `/tenant/auth/me` and the JWT claim snapshot.
- Permission helpers: `usePermissions`, `useHasPermission`, `hasPermission` in `src/features/auth/hooks.ts`; `<Can>` in `src/features/auth/Can.tsx`; `<RequirePermission>` in `src/app/RequirePermission.tsx` for route guards.
- Navigation is config-driven by `src/app/navigation.ts` (`NavItem[]`). Every page that should appear in the sidebar/bottom nav needs an item there; set `permission` to hide it and `badgeKey` for count pills fed by `src/lib/navBadges.ts`.
- Do not add nav items for routes that do not exist yet. Orders is intentionally omitted until that page exists; Profile is implemented at `/profile`.

## UI conventions

- Mobile-first shell: fixed bottom nav on small screens, sidebar on `md+`. Reuse the CSS component classes in `src/index.css` (`app`, `card`, `auth-*`, `field`, `input`, `btn`, `nav-item`) until a fuller design system is introduced.
- Semantic Tailwind tokens are mapped in `src/index.css` (`bg-card`, `text-muted-foreground`, `border-border`, sidebar tokens, etc.). Prefer utilities over raw hex.
- Forms currently use controlled inputs; when a form library is introduced, keep validation errors mapped from `ApiError.validationErrors`.

## Known gaps

- Login, forgot/reset password, Home, and Profile/security pages exist. Tenant users/roles/permissions admin screens, file upload UI, and all domain features are not implemented yet.
- No test setup (no Vitest/Jest, no test script).
- `<RequirePermission>` exists but is not used by any route yet.
- `useNavBadgeCounts()` returns `{}` until real countable resources exist.
- Backend tenant APIs for users/roles/files exist; frontend coverage is the missing piece. Auth self-service (`/me`, change-password, 2FA setup/verify/disable) is implemented.
