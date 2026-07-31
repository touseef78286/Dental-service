# Production Readiness Report — Anas Dental Services

- **Audit date:** 2026-07-31
- **Scope:** Architecture, Security, Database, Backend, Frontend, Performance, Accessibility, QA, Documentation
- **Auditor:** Independent production audit (Milestone 8, DEC-027)
- **Readiness score:** **4.4 / 5.0 — APPROVED for deployment (with manual follow-ups)**

---

## Readiness Score Summary

| Category | Weight | Score | Notes |
| -------- | ------ | ----- | ----- |
| Security | 25% | 4.6 | All CRITICALs fixed; manual secret rotation + migration apply remain |
| Database & Migrations | 15% | 4.2 | Migration 002 authored + validated; **not yet applied to Supabase** |
| Backend & API | 15% | 4.6 | Clean Architecture, RBAC centralized, typed errors |
| Frontend & UX | 15% | 4.4 | Reloads removed, wizard timezone/date correctness, placeholders labeled |
| Performance | 10% | 4.2 | Rate limiting, image warning debt, no DB-index scan issues |
| Accessibility (WCAG 2.1 AA) | 10% | 4.3 | Contrast/tooltip/nav fixes; remaining `<img>` LCP debt |
| QA & Documentation | 10% | 4.3 | Validation gate green; manual test suite not yet run |
| **Weighted readiness** | | **4.4** | |

**Grading:** 4.5–5.0 Deploy immediately · 4.0–4.5 Deploy after manual follow-ups · 3.0–4.0 Fix HIGH issues first · <3.0 Not ready.

---

## 1. Validation Gate (run after all fixes)

| Check | Command | Result |
| ----- | ------- | ------ |
| TypeScript | `npx tsc --noEmit` | ✅ 0 errors |
| ESLint | `npx eslint .` | ✅ 0 errors, exit 0 (25 pre-existing warnings in pre-6.5 modules only) |
| Prisma | `npx prisma validate` | ✅ schema valid |

---

## 2. CRITICAL Findings — All Fixed ✅

| # | Finding | Fix |
| - | ------- | --- |
| C1 | Dev-fallback `JWT_SECRET` usable in production; no issuer/audience | Enforced 32-char secret in production, dev-only fallback, issuer + audience claims (`lib/auth/session.ts`) |
| C2 | `requireRole()` was dead code; controllers used local guards that verified JWT + token role **without DB `isActive` re-check** | Rewrote `lib/auth/guards.ts` as single source of truth with DB re-check; all 7 controllers migrated (DEC-027) |
| C3 | Admin appointment routes had **no role check** (any authenticated staff could access/change) | `requireRole`/`requireAnyStaffSession` enforced on all appointment admin routes |
| C4 | Migration drift: 001 missed `AuditLog`, `GalleryItem`, lockout columns, 8 indexes | Authored `migration-002` capturing full drift; schema + `prisma migrate deploy` now consistent |
| C5 | `passwordHash` leaked via `GET /api/admin/doctors/[id]` and mutation responses | `safeUserSelect` + hardcoded `select` projections (no `passwordHash`) |
| C6 | CSV formula injection (`=`, `+`, `-`, `@`, tab, CR) | `'` prefix in all 3 CSV exporters |
| C7 | Login user enumeration (distinct inactive/locked messages; no timing equalization) | Generic `'Invalid email or password.'` + dummy bcrypt comparison |
| C8 | Unbounded rate-limiter Map; spoofable `x-forwarded-for` | Map pruning >1000 entries; `x-real-ip`/right-most forwarded value |
| C9 | Live API keys committed in `.agents/mcp.json`, `.continue/agents/new-config.json` (not gitignored) | `.gitignore` updated; **manual follow-up: rotate keys** |
| C10 | Dead `server/index.ts` depended on uninstalled `express`; stale `.eslintrc.json`; incomplete `.env.example` | Removed dead files; expanded `.env.example` |

## 3. HIGH / MEDIUM Findings — All Fixed ✅

| # | Finding | Fix |
| - | ------- | --- |
| H1 | Full-page reloads (`window.location.assign`) in header/services; `tel:` via `location.href` | `<Link>` conversions; `tel:` kept as anchors |
| H2 | Hydration mismatch on `new Date().getFullYear()` | Module constant + `suppressHydrationWarning` |
| H3 | Sitemap `lastModified: new Date()` (nondeterministic builds) | Static `lastModified` date |
| H4 | Wizard `new Date('YYYY-MM-DD')` UTC-midnight day-shift (negative-offset users) | `lib/format.ts` `formatAppointmentDate` (local parse) |
| H5 | False "confirmation email" claim + placeholder phone `0300-1234567` | Text corrected to "save your appointment number"; real clinic phone `0303-6400032` |
| H6 | Footer label contrast `#76C7B7` on white (≈2.4:1) | `text-brand-600` |
| H7 | Mobile-nav / tooltip missing ARIA wiring | `aria-controls` + panel id; `aria-describedby` via `cloneElement` |
| H8 | Stale "Analytics (Upcoming)" nav item; stale seed comment | Removed nav item; seed comment corrected to native bcrypt/JWT |
| H9 | Schema index drift on `assignedToId` / status-history / gallery | Added indexes + explicit `onDelete` rules |
| H10 | Decimal inconsistency in nested `service.price` | Normalized to `Number` |

## 4. Verified NON-Issues (no action needed)

- Rate limits present: contact 3/hr, appointments 5/hr, login 5/15min.
- All POST/PATCH/DELETE admin routes validated with Zod.
- No raw SQL injection (parameterized `INSERT...ON CONFLICT` only).
- No `dangerouslySetInnerHTML`.
- `robots.ts` correct.

## 5. Manual Follow-Ups Required (out of code scope) 🔒

1. **Rotate `JWT_SECRET`** in the live `.env` to a fresh 32+ char random value.
2. **Rotate the API keys** that were previously committed in `.agents/mcp.json` and `.continue/agents/new-config.json`.
3. **Apply migration 002** to Supabase: `npx prisma migrate deploy` (or paste `prisma/migrations/20260731000000_migration-002-audit-gallery-user-hardening/migration.sql` into the SQL Editor). Local ports 5432/6543 are blocked on this network — Supabase SQL Editor works.
4. Run the manual E2E suite per `.ai/testing.md` (Categories 16 INB-* and 17 AUD-* remain outstanding).
5. Replace remaining `<img>` usages in admin gallery with `next/image` (25 ESLint warnings, LCP/bandwidth).

## 6. Recommendation

**Approved for deployment pending the 5 manual follow-ups above.** The codebase now passes all three validation gates, all CRITICAL/HIGH issues confirmed by the audit are remediated, and the RBAC/security posture is centralized and testable. After secret rotation and migration 002 application, the readiness score can rise to ~4.8.
