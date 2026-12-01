# CESAR/CRM — Project Tracker

> **Read `docs/PRD.md` and this file first, every session, before touching code.**
> PRD = scope & acceptance criteria (source of truth for *what*). This file = status & log (source of truth for *where things stand*). Don't let them drift — if scope changes, edit the PRD and log the change here.
> Update the "Last Session Log" section at the end of every work session — even a short one — before ending the conversation.

---

## 1. Project Snapshot

- **What it is:** Multi-tenant property management platform (landlords/PMs, tenants, leases, payments, maintenance, screening).
- **Stack:** React 19 + TypeScript 5.9 + Vite 7, Tailwind CSS 3, react-router-dom 7, Lucide icons. Deployed on Vercel (project `cesar-crm`, Hobby plan).
- **Backend:** Clerk (Auth) + Neon (Postgres, RLS-enforced) + Cloudflare R2 (storage) — replacing the original Bolt.new/Bolt Database scaffold.
- **Full scope:** `docs/PRD.md` (18 epics, reconstructed — original PRD not located).
- **Status:** Late Epic 1 (Foundation & Auth). Clerk installed and wired; Sign In/Sign Up UI and route gating exist; Neon schema + RLS live and force-enforced; the Clerk `user.created` webhook is live and verified end to end (2026-12-01). 3 of 4 Epic 1 acceptance criteria are met. The remaining gate is the API layer (tenant blocked at the API/query layer).

## 2. Open Items
- [x] npm audit vulnerabilities from svix install (2 moderate, 1 high) resolved via `npm audit fix` — 0 vulnerabilities remaining, confirmed via clean tsc build + passing RLS suite.

- [ ] Current UI (`/properties`, dashboard KPIs, likely `/tenants`, `/leases`, `/payments`) renders hardcoded mock arrays, not live data - confirmed via screenshot 2026-09-25. This is expected pre-Epic-2 scaffolding, not a regression, but must be swapped for real API-layer calls as part of Epic 2's acceptance criteria (already specified: "real queries through the API layer, not placeholders"). Do not build new features on top of the mock arrays - build against the real API client shape even if the backend isn't wired yet. The header name/role ("Cesar Aguilar / Property Manager") is also hardcoded.

- [ ] Original 16-EPIC PRD still not located. Current `docs/PRD.md` is a reconstruction; treat as authoritative unless the original turns up and conflicts.

- [ ] Minor: `tsconfig.app.json` has a deprecated-`baseUrl` warning (TS 6/7). Fix is to delete the `"baseUrl": "."` line — `paths` already resolves relative to the tsconfig file under `moduleResolution: "bundler"`, so nothing depends on it. Not blocking, low priority.

- [ ] **Vercel env vars still missing:** `DATABASE_URL_APP` (app_user) and `CLERK_SECRET_KEY` — add both before building the real API layer. `CLERK_WEBHOOK_SECRET` is currently set for **Production only**; add Preview if preview deployments ever need the webhook.

- [ ] **Bug: `/sign-up` while already signed in** redirects to a *relative* `dashboard` path, producing an endless `/SignUp/dashboard/dashboard/...` loop. Fix the redirect target to an absolute `/dashboard` (check the Sign Up route and Clerk `forceRedirectUrl` / `fallbackRedirectUrl`).

- [ ] **Sign-up form not yet verified end to end.** The 2026-12-01 webhook test used a user created from the Clerk dashboard, not the app's own `/sign-up` page. Run a real signup from a confirmed signed-out private window and confirm the flow completes.

- [ ] **Webhook decisions pending:** (a) a Clerk user with no email (phone-only signup) returns 400 and would be an orphaned Clerk user; (b) every signup creates a NEW organization plus a manager, so tenant invitations (Epic 9) need a different flow.

- [ ] **Schema gap for Epic 9:** policy `users_isolation` lets a tenant-role user read every user in their org.

- [ ] **Test data and backfill:** the 2026-12-01 test user exists in both Clerk and Neon (1 org + 1 manager row). Decide whether to delete it. The Sep 15 Clerk account has no Neon row and won't get one automatically; decide whether to backfill it by hand.

- [ ] **Launch blockers to remember (Epic 18):** Clerk is a development instance (production instance with new keys needed); Vercel Hobby is non-commercial, so revisit hosting before any paid use.

## 3. Phase / Epic Checklist

Full scope and acceptance criteria for each epic are in `docs/PRD.md` §6. This section tracks completion only — don't duplicate the criteria text here, just check items off as the PRD's stated criteria are met.

- [ ] **Epic 1 — Foundation & Auth (Clerk + Neon migration)**
  - [x] Automated cross-org/cross-role RLS isolation test suite (`scripts/test-rls-isolation.mjs`) - 12/12 assertions passing
  - [x] Neon project provisioned/confirmed
  - [x] `users`/`organizations` tables + Clerk `user.created` webhook wiring (verified 2026-12-01: 1 org + 1 manager row from a fresh Clerk user)
  - [x] Role model (`admin`/`manager`/`tenant`) enforced via RLS
  - [x] Bolt SDK fully removed, Supabase also removed; Clerk SDK installed and provider wired in main.tsx (`grep -rniE "bolt|supabase" src/` returns nothing, re-confirmed 2026-12-01)
  - [ ] RLS policy pass across existing tables
  - [ ] Login/signup/forgot-password/tenant-login flows working end-to-end (sign-in gating verified; sign-up page flow and tenant-login still unverified; see Open Items)
  - [ ] *All 4 PRD acceptance criteria for Epic 1 verified* — 3 of 4 met; the open one is "tenant blocked at the API/query layer", which needs the API layer
- [ ] **Epic 2 — Dashboard & Properties**
- [ ] **Epic 3 — Tenants & Leads**
- [ ] **Epic 4 — Screening**
- [ ] **Epic 5 — Leases**
- [ ] **Epic 6 — Payments & Rent Collection** (schema/UI only, no live processor — see PRD Non-Goals)
- [ ] **Epic 7 — Maintenance Requests**
- [ ] **Epic 8 — Communications & Notifications**
- [ ] **Epic 9 — Tenant Portal**
- [ ] **Epic 10 — Reporting & Analytics**
- [ ] **Epic 11 — Document Management** (Cloudflare R2)
- [ ] **Epic 12 — Security & Compliance**
- [ ] **Epic 13 — Automation & Workflows**
- [ ] **Epic 14 — Integrations & API**
- [ ] **Epic 15 — SEO & Performance** (public pages — can run in parallel, no blockers)
- [ ] **Epic 16 — Mobile & PWA**
- [ ] **Epic 17 — Testing & QA** (continuous, formalize before launch)
- [ ] **Epic 18 — Deployment & Launch**

## 4. Housekeeping Log

- `npm audit fix` run — 0 vulnerabilities remaining (was 13: 1 low, 1 moderate, 11 high).
- `docs/PROJECT_TRACKER.md` + lockfile committed and pushed (`ce1b03e`, 2026-08-31).
- `docs/PRD.md` drafted (reconstructed, 18 epics); updated 2026-12-01 with webhook behavior, Epic 9 additions, and Epic 1 criteria status.
- `tsconfig.app.json` — deprecated `baseUrl` flagged, fix identified, not yet applied.
- 2026-12-01: cleaned this file — removed duplicate 2026-09-24 log entries, put the session log in true date order, corrected React 18 → 19 and "3 criteria" → 4.

## 5. Last Session Log

*(Most recent entry on top. One entry per session — a few lines is enough: what changed, what's next, any open decision.)*

### 2026-12-01
- Switched the git remote to HTTPS (SSH port 22 is blocked on this network). Added `.env.*` to `.gitignore` (`9c4f886`); confirmed no `.env` was ever committed (full history checked).
- Added the `vercel.json` SPA rewrite `/((?!api/).*)` → `/index.html` (`5321993`); before this, deep links like `/dashboard` returned a Vercel 404.
- Confirmed Sign In / Sign Up pages and `RequireAuth` already existed; verified in a private window that `/dashboard` redirects to Clerk sign-in. This is UI gating only, not a security boundary.
- Built and pushed the Clerk `user.created` webhook (`api/webhooks/clerk.ts`, `01cca6c`): Svix signature check on the raw body, one atomic CTE statement creating the org and a `manager` user, idempotent on `clerk_user_id` (23505 treated as success), 500 on DB failure so Clerk retries, logs only the Clerk user id.
- Env var gap found and fixed: added `CLERK_WEBHOOK_SECRET` (Production, Secret) and replaced the stale `DATABASE_URL` with the current pooled `neondb_owner` string from the Neon console; redeployed. Created the Clerk webhook endpoint (`user.created` only).
- **Verified end to end:** a user created from the Clerk dashboard fired `user.created`, Clerk's Message Attempts showed Succeeded, and Neon held exactly 1 organization + 1 user with `role = manager`. Closes Epic 1 AC #1. Epic 1 now has 3 of 4 criteria met (AC #1, #3, #4); AC #2 (tenant blocked at the API layer) is open pending the API layer.
- Re-ran `grep -rniE "bolt|supabase" src/` — empty.
- Found: `/sign-up` while signed in loops through relative `/dashboard` redirects (see Open Items). Real sign-up form flow still unverified.
- Clerk is still a development instance. Updated `docs/PRD.md` with webhook behavior, Epic 9 invitation + `users_isolation` items, Epic 2 mock-data/header replacement, and Epic 18 notes.
- **Next:** add `DATABASE_URL_APP` and `CLERK_SECRET_KEY` to Vercel, then build the API layer (serverless functions that validate the Clerk session, resolve org and role, and set `app.current_org_id` and `app.current_role` per transaction using `DATABASE_URL_APP`). Then Epic 2: replace the mock-data pages with real API calls.

### 2026-09-25
- Resolved a multi-hour credential incident: `neondb_owner` and `app_user` passwords both went through several failed rotation attempts (clipboard auto-capture from terminal selections, bash quoting issues) before landing on a reliable method — VS Code editor-pane paste for the owner role, and a fully self-contained Node script (generates its own password, no human paste step) for `app_user`. Both roles now confirmed working via live connection test.
- Wrote `docs/CONSTITUTION.md` (mission, stack, roadmap pointer) and cross-linked it from PRD.md §"Companion doc". Committed as `705865c`.
- Rewrote `ARCHITECTURE.md` to replace the stale Bolt-era stack description with the current Clerk/Neon/R2 stack, the two-role RLS model (`neondb_owner` vs `app_user`), and split the schema section into live-now vs. planned tables.
- Flagged that the running app's `/properties` UI and dashboard KPIs render hardcoded mock data, not live queries — logged as an open item, tied explicitly to Epic 2's acceptance criteria so it isn't lost.
- **Next:** write the automated cross-org/cross-role RLS test suite (now unblocked — `app_user` has a real password), then Sign In/Sign Up pages, then the Clerk `user.created` webhook.

### 2026-09-24 (cont'd)
- Security incident: Neon credentials (neondb_owner and app_user passwords) were accidentally pasted in plaintext during an unrelated research question. Both rotated immediately via Neon Console's Reset Password flow; re-ran scripts/test-rls-isolation.mjs after each rotation to confirm connectivity — 12/12 passing both times.
- Confirmed no Clerk secret key exists yet (frontend-only Clerk usage so far via @clerk/clerk-react); confirmed VITE_CLERK_PUBLISHABLE_KEY is not sensitive (baked into the client bundle by design, Clerk's intended behavior).
- Installed `svix` (needed to verify Clerk webhook signatures for the upcoming user.created webhook). npm flagged 3 vulnerabilities (2 moderate, 1 high) on install — under review, not yet fixed.
- **Next:** review npm audit output before deciding whether to run npm audit fix; confirm CLERK_SECRET_KEY added to .env; then create the Clerk webhook endpoint (generates CLERK_WEBHOOK_SECRET) and build the user.created handler.

### 2026-09-24
- Wrote and ran `scripts/test-rls-isolation.mjs` — automated cross-org/cross-role RLS isolation test, 12/12 assertions passing (positive control, cross-org block, tenant-role block on properties/units/tenants, org-scoped-not-tenant-blocked on organizations/users). Confirmed `grep -rE "bolt|supabase" src/` returns empty — AC#3 closed. Closes Epic 1 acceptance criteria #3 and #4.
- **Next:** Sign In/Sign Up pages (Clerk prebuilt components), then the `user.created` webhook, to close AC#1 — the last gate on Epic 1.

### 2026-09-21
- Added `current_app_role()`; replaced `properties_isolation`, `units_isolation`, and `tenants_isolation` with role-aware `using` and `with check` clauses that exclude the `tenant` role.
- Verified via `pg_policies` that all three policies show `current_app_role() <> 'tenant'` in both clauses; committed as `3c838f2`.
- The reserved-keyword gotcha was caught: `current_role` is a PostgreSQL built-in, so the function is named `current_app_role()` instead.
- No PRD changes are needed until the automated cross-org/cross-role RLS test exists.
- **Next:** write the automated cross-org/cross-role RLS test before starting the Sign In/Sign Up UI or Clerk webhook, then gate dashboard routes behind auth and build the `user.created` webhook with a separate `bypassrls` connection.

### 2026-09-20
- Verified via query against `pg_class` that all 5 core tables (`organizations`, `users`, `properties`, `units`, `tenants`) have both `relrowsecurity` and `relforcerowsecurity` = true in the live Neon "production" branch.
- Confirmed the earlier Vercel build failure (commit `09c08ad`, "npm run build" TS errors) was stale — current HEAD is a different commit that already contains the TypeScript fixes.
- Added FORCE ROW LEVEL SECURITY to `db/migrations/001_schema_and_rls.sql` to match the live database (see commit above).

### 2026-09-08
- Installed @clerk/clerk-react, removed unused @supabase/supabase-js dependency
- Wrapped app in <ClerkProvider> in src/main.tsx, wired to VITE_CLERK_PUBLISHABLE_KEY
- Confirmed app boots clean with Clerk loaded (dev-key warning only, expected)
- Next: build Sign In / Sign Up pages using Clerk's prebuilt components, gate dashboard routes behind auth

### 2026-08-31 (session end — handing off to a new Claude session)
- Reviewed a `tsconfig.app.json` deprecation warning (`baseUrl`) — fix identified (delete the line), not yet applied to the file.
- Generated a resume prompt for starting a fresh Claude session, pointing it at this tracker + the PRD and instructing it not to re-derive settled decisions (Bolt→Supabase, epic breakdown).
- **Stopping point:** `docs/PRD.md` commit status unconfirmed — verify it's actually pushed before assuming the new session can read it from the repo. `package.json` Bolt/Supabase dependency check still not done.
- **Next:** in the new session — (1) confirm PRD is committed/pushed, (2) run the `package.json` check, (3) apply the `tsconfig.app.json` fix if not already done, (4) begin Epic 1 work.
- **Open decision:** none blocking.

### 2026-08-31 (cont'd)
- Drafted full PRD (`docs/PRD.md`) — 18 epics with scope, acceptance criteria, dependency graph. Reconstructed from ARCHITECTURE.md since original PRD wasn't located.
- Rewrote this tracker's checklist to mirror the PRD's Epic 1 criteria 1:1 instead of the earlier shorthand version.
- Tracker + lockfile committed/pushed. PRD not yet committed.

### 2026-08-31
- Reopened repo after pause. Confirmed `git status` clean except lockfile from `npm install`/`npm audit fix`.
- Flagged that `ARCHITECTURE.md` is stale (Bolt, not Supabase) and that the original 16-EPIC PRD is not currently locatable.
- Created this tracker as the canonical resume point.