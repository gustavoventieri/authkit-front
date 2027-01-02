# Olimpo Front

Front-end of **Olimpo**, a single access point to the platforms a company uses: sign up, email verification, mandatory two-factor authentication (TOTP), sign in, password reset and session handling. The API lives in [olimpo-back](https://github.com/gustavoventieri/olimpo-back).

Built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form and Zod.

## How the session works

- The browser never calls the API directly: it calls `/api/*` on the front's own domain, and `proxy.ts` forwards the request on the server to `API_URL` (e.g. `/api/auth/sign-in` → `${API_URL}/auth/sign-in`), adding the `x-vercel-protection-bypass` header when `API_PROTECTION_BYPASS_SECRET` is set. The secret stays on the server, and a header sent by the browser with that name is dropped.
- The API sets the session as `httpOnly` cookies (`access_token`, `refresh_token`), which pass through the proxy and belong to the front's domain: the front never reads or stores tokens, and nothing goes to `localStorage`.
- When the access token expires, the API client calls `POST /sessions/refresh` once and retries the request. If the refresh fails, the user is sent to the sign-in page.
- Mutating requests send the `X-XSRF-TOKEN` header with the value of the API's `XSRF-TOKEN` cookie.
- `proxy.ts` redirects based on the presence of the session cookie: without a session, protected routes go to `/sign-in` (keeping the destination in `?next`); with a session, the auth pages go to `/`. `/terms` and `/privacy` are open to everyone. The API authorizes every request, so hiding a button is never the only protection.
- The current step of sign-in, sign-up and password reset survives a page refresh (`sessionStorage`, per tab). Passwords and recovery codes are never stored.

Since every call goes through the front's domain, the browser needs no CORS and the API can keep `COOKIE_DOMAIN` empty. The API's `CORS_ALLOWED_ORIGINS` and `COOKIE_DOMAIN` still apply to clients that call it directly.

## Running locally

Requirements: Node.js 20+, pnpm and the [Olimpo API](https://github.com/gustavoventieri/olimpo-back) running.

```bash
cp .env.example .env.local   # adjust API_URL if needed
pnpm install
pnpm dev
```

Open http://localhost:3000.

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Public URL of this site, without a trailing slash; used by `sitemap.xml`, `robots.txt` and metadata (e.g. `https://olimpo.example.com`) |
| `API_URL` | Server only. API URL, including the context path (e.g. `http://localhost:8080/api/v1`, or the API project URL on Vercel) |
| `API_PROTECTION_BYPASS_SECRET` | Server only. "Protection Bypass for Automation" secret of the API project on Vercel (sent as `x-vercel-protection-bypass`); empty when the API has no Deployment Protection |
| `NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS` | Seconds before a new email code can be requested; keep it equal to the API's `EMAIL_CODE_RESEND_INTERVAL` |

`NEXT_PUBLIC_` variables are embedded at build time: set them before `pnpm build`. `API_URL` and `API_PROTECTION_BYPASS_SECRET` are read at runtime, on the server.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | Oxlint (React, Next.js, accessibility and import rules) |
| `pnpm typecheck` | Generates route types and runs `tsc` |

## Structure

```
app/            routes: (auth) sign-in, sign-up, forgot-password · (app) hub and settings (account for everyone,
                administration for admins) · (legal) terms, privacy
                plus icons, manifest, robots.txt and sitemap.xml
components/     account, auth (forms and flow steps), brand, hub, layout, legal, settings, shared, ui (shadcn)
config/         app settings, routes, roles and validated env
data/           static data (password rules)
hooks/          TanStack Query hooks (auth) and UI hooks
lib/            API client, errors, redirects
schemas/        Zod schemas and the types inferred from them: fields.ts (one rule per field, same as the API) and auth.ts (one schema per form)
providers/      auth and theme providers
services/       one file per API area (auth, mfa, password, session, user)
types/          API and domain types
proxy.ts        route protection
public/         logo and app icons
.github/        CI pipeline
```

## Pipeline

GitHub Actions runs on every push and pull request to `master`:

| Workflow | What it does |
|----------|--------------|
| Continuous Integration | Installs with `pnpm install --frozen-lockfile`, then runs lint, typecheck and build |
| CodeQL Analysis | Static analysis of the JavaScript/TypeScript code |
| Dependency Security | [Grype](https://github.com/anchore/grype) scans the dependencies in `pnpm-lock.yaml` and fails on high or critical vulnerabilities |
