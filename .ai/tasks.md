# Task List

## Initialization Tasks

- [x] Create `.ai` documentation folder
- [x] Create foundational knowledge files
- [x] Finalize business and client model details
- [x] Review documentation for consistency and completeness

## Planning Tasks

- [x] Define website page structure and content sections
- [x] Build information architecture for services and contact
- [x] Agree on brand voice, colors, and user experience goals
- [ ] Create wireframes or visual mockups

## Implementation Preparation Tasks

- [x] Select technology stack for the website
- [x] Define folder structure and content organization
- [x] Prepare empty scaffold for MVP implementation
- [x] Complete reusable component library
- [ ] Set up hosting and deployment plan

## Future Development Tasks

- [x] Implement homepage and services content
- [x] Add responsive navigation and footer
- [x] Integrate contact actions and map directions
- [ ] Validate on mobile and desktop viewports
- [ ] Prepare launch checklist and QA plan
- [x] Add UI foundation components and theme tokens
- [x] Add About, Services, Doctors, Gallery, and Contact pages

## Milestone 1 — Appointment Booking Backend

- [x] Update and validate Prisma schema (AppointmentSequence, @@unique guard)
- [x] Run prisma validate — schema valid
- [x] Run prisma generate — Prisma client v5.22.0 regenerated
- [x] Implement lib/middleware/api-error-handler.ts
- [x] Implement lib/clinic/clinic-settings.repository.ts
- [x] Implement lib/appointments/appointment.validators.ts (with phone normalization)
- [x] Implement lib/appointments/appointment.repository.ts (atomic sequence)
- [x] Implement lib/appointments/appointment.service.ts
- [x] Implement lib/appointments/appointment.controller.ts
- [x] Implement app/api/appointments/route.ts (POST)
- [x] Implement app/api/appointments/availability/route.ts (GET)
- [x] Create prisma/seed.ts (ClinicSettings + 6 DentalService rows)
- [x] Add tsx devDependency + prisma seed config to package.json
- [x] Run database migration (npx prisma migrate dev --name milestone-1-appointments)
- [x] Run seed (npx prisma db seed)
- [x] Run npx tsc --noEmit — 0 errors
- [x] Run npx prisma validate — schema valid

## Milestone 2 — Database (Complete ✅)

- [x] Final pre-migration architecture review (9 tables, 2 enums, 15 indexes)
- [x] Schema frozen: User, DoctorProfile, DentalService, Appointment, AppointmentSequence,
      AppointmentStatusHistory, ClinicSettings, ClinicHoliday, ContactMessage
- [x] prisma validate — schema is valid
- [x] Migration 001 applied to Supabase via SQL Editor (port 5432/6543 blocked on local network)
- [x] prisma generate — Prisma Client v5.22.0 regenerated
- [x] tsc --noEmit — 0 errors
- [x] Database seeded via Supabase SQL Editor: - ClinicSettings (1 row: openTime=09:00, closeTime=19:00, slotDuration=30, workingDays=Mon-Sat) - DentalService (6 rows: family-dentistry, cosmetic-dentistry, preventive-care,
      restorative-dentistry, emergency-care, oral-hygiene with displayOrder 1-6) - Admin User (email: admin@anasdental.com, role: ADMIN, isActive: true)
- [x] All seed records verified in Supabase Table Editor

## Milestone 3 — Appointment Backend APIs (Complete ✅)

- [x] Add NotFoundError (404) to api-error-handler.ts
- [x] Fix service-not-found: ValidationError (400) → NotFoundError (404)
- [x] Add working-day guard (ClinicSettings.workingDays) in getAvailableSlots
- [x] Add working-day guard (ClinicSettings.workingDays) in bookAppointment
- [x] Reorder bookAppointment: past-date check before first DB call
- [x] Fix date extraction to use ISO string slice (no UTC conversion artifact)
- [x] Fix availability date range: use exclusive next-day boundary
- [x] Enrich AvailabilityResult with serviceName + isWorkingDay flag
- [x] Enrich BookingResult with service name + dateTime
- [x] Migrate ESLint config from .eslintrc.json to eslint.config.mjs (ESLint v9)
- [x] npx tsc --noEmit — 0 errors
- [x] npx eslint — 0 errors, 0 warnings (flat config)
- [x] npx prisma validate — schema valid
- [x] Manual tests: GROUP A (no-DB) 10/10 passed
- [x] Manual tests: GROUP B (DB-dependent) 5/5 documented ⚠️ (network blocks port 6543)
- [x] Production Readiness Review completed (Code logic sound, TZ logic verified, network block confirmed on 5432 and 6543)

## Milestone 4: Production Appointment Booking Wizard (Status: ✅ Complete)

- [x] Validate and refine UI Component System integration.
- [x] Implement `app/book/page.tsx` for wizard entry point.
- [x] Create client-side `AppointmentWizard` container and state manager.
- [x] Implement Wizard Steps 1-5 (Service, Date/Time, Details, Review, Success).
- [x] Integrate React Hook Form and Zod client-side validation.
- [x] Verify production readiness, loading, and error states.
- [x] Run all validations (TS + ESLint).

## Milestone 4.5: Production QA Audit (Status: ✅ Complete)

- `[x]` Implement `RateLimiter` abstraction (In-Memory + Upstash Redis).
- `[x]` Apply Rate Limiting to `POST /api/appointments` and `POST /api/contact`.
- `[x]` Implement dynamic `app/sitemap.ts` and `app/robots.ts`.
- `[x]` Inject JSON-LD Schema (DentalClinic) into layout.
- `[x]` Audit and unify `Metadata` (Title, Desc, Canonical) across all pages.
- `[x]` Pass all TypeScript, ESLint, and Prisma validations.

## Milestone 5: Admin Authentication & Authorization (Status: ✅ Complete)

- `[x]` Schema: Add `passwordHash` (required), `failedLoginAttempts`, `lockedUntil` to `User`.
- `[x]` Schema: Add `AuditLog` entity for authentication audit tracking.
- `[x]` Utils: Implement `bcryptjs` hashing & `jose` JWT session management (HttpOnly cookie, 1h expiry).
- `[x]` Clean Architecture: Implement `AuthRepository`, `AuthService`, `AuthController`, and `AuthValidator`.
- `[x]` Security: Account lockout (5 attempts -> 15 min lock), Rate Limiting (5 requests / 15 min per IP), Audit logging.
- `[x]` API: Implement `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session`.
- `[x]` Middleware: Protect `/admin/*` routes with automatic token validation and login redirect.
- `[x]` Frontend: Create `app/admin/login/page.tsx` with healthcare design system, loading state, show/hide password, and error handling.
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly.

## Milestone 5.5: Auth & Authorization Security Audit (Status: ✅ Complete)

- `[x]` Middleware: Protect `/api/admin/*` API endpoints with HTTP 401 JSON responses.
- `[x]` Security: Require `JWT_SECRET` in production runtime environments.
- `[x]` Authorization: Add active account status verification in `requireRole` guard.
- `[x]` Lockout: Reset attempt counter to 1 when previous `lockedUntil` duration has elapsed.
- `[x]` Database: Add indexes for `AuditLog` (`userId`, `email`, `action`, `createdAt`) & `User` (`role`, `isActive`).
- `[x]` Frontend UX & ARIA: Added `role="alert"` and `aria-live="polite"` to login error container.
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly.

## Milestone 7: AI Generated E2E Testing Suite (Status: ✅ Complete)

- `[x]` Testing Docs: Created `.ai/testing.md` detailing 15 test categories across implemented features.
- `[x]` Categorization: Marked pending modules (Admin Dashboard UI) as "Pending Implementation".
- `[x]` Suites: Defined Smoke Test Suite (< 2 min), Regression Test Suite, and UAT Plan.
- `[x]` Checklists: Authored Production Readiness, Client Acceptance, Deployment Verification, and Post-Deployment Monitoring Checklists.
- `[x]` Architecture Logs: Updated `.ai/tasks.md`, `.ai/progress.md`, `.ai/decisions.md` (DEC-020).

## Milestone 6.1: Admin Dashboard Foundation (Status: ✅ Complete)

- `[x]` Repository: Single-call DB aggregation in `lib/admin/dashboard.repository.ts` (`getDashboardStats()`).
- `[x]` Component Primitives: Created `AdminEmptyState`, `AdminLoadingState`, `AdminStatCard`, `AdminPageHeader`, `AdminTableWrapper`, `AdminConfirmDialog`.
- `[x]` Layout Shell: Implemented `AdminLayout`, `AdminSidebar`, `AdminTopbar` with mobile drawer support.
- `[x]` User Profile Dropdown: Future-ready dropdown (Profile, Security, Change Password, Activity, active Logout).
- `[x]` Server Auth: Server-side session verification in `app/admin/layout.tsx`.
- `[x]` Dashboard Landing: Created `app/admin/page.tsx` rendering 6 StatCards with live DB metrics.
- `[x]` Placeholders: Created professional empty-state pages for all 8 sidebar routes.
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly.

## Milestone 6.2: Appointment Management Module (Status: ✅ Complete)

- `[x]` Backend Validators: Created `AdminAppointmentQuerySchema`, `UpdateAppointmentStatusSchema`, `UpdateAppointmentDetailsSchema`, `BulkAppointmentStatusSchema`.
- `[x]` Backend Repository: Created `findAdminAppointments`, `findAppointmentById`, `updateAppointmentStatusTx`, `updateAppointmentDetailsTx`, `findAllDoctors`.
- `[x]` Backend Service: Enforced strict state machine rules, OCC `updatedAt` checks, CSV exporter, bulk status summary.
- `[x]` API Routes: Implemented `/api/admin/appointments`, `/export`, `/bulk-status`, `/[id]/status`, `/[id]/details`, `/doctors`.
- `[x]` Frontend Table: Interactive table with search, filters, column sorting, checkboxes, status badges, pagination.
- `[x]` Slide-Over Drawer: Patient details, doctor assignment, clinical notes editor, valid status action buttons, status history timeline.
- `[x]` Bulk Operations: Floating bulk action bar for Bulk Confirm & Bulk Cancel with detailed result summary.
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly with 0 errors.

## Milestone 6.3: Services & Clinic Settings Management (Status: ✅ Complete)

- `[x]` Backend Validators: Created `dental-service.validators.ts` and `clinic-settings.validators.ts`.
- `[x]` Backend Repository: Created `dental-service.repository.ts` and updated `clinic-settings.repository.ts`.
- `[x]` Backend Services: Implemented service CRUD, slug validation, appointment reference deletion safeguard, reordering, clinic hours validation, holiday management.
- `[x]` API Routes: Implemented `/api/admin/services` (`/[id]`, `/bulk-active`, `/reorder`), `/api/admin/clinic-settings`, `/api/admin/clinic-holidays` (`/[id]`).
- `[x]` Frontend UI: Implemented `/admin/services` page with data table, Live Preview Card drawer, reordering buttons, bulk active toggle, delete modal.
- `[x]` Settings UI: Implemented `/admin/settings` page with Operating Hours form, Working Days selector, Holiday Calendar manager, and Clinic Info.
- `[x]` Authorization: Enforced `Role.ADMIN` guards for all mutation operations (returning HTTP 403 Forbidden).
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly with 0 errors.

## Milestone 6.4: Doctors & Gallery Management (Status: ✅ Complete)

- `[x]` Database Schema: Created `GalleryItem` model with indexes on `category`, `isActive`, `displayOrder`. Generated Prisma client.
- `[x]` Storage Abstraction: Created `lib/storage/storage-provider.ts` (`StorageProvider` interface & `DefaultUrlStorageProvider`).
- `[x]` Doctors Backend: Created `doctor.validators.ts`, `doctor.repository.ts`, `doctor.service.ts` (using `bcryptjs`), `doctor.controller.ts`, and API routes (`/api/admin/doctors`, `/[id]`, `/bulk-active`, `/reorder`).
- `[x]` Gallery Backend: Created `gallery.validators.ts`, `gallery.repository.ts`, `gallery.service.ts`, `gallery.controller.ts`, and API routes (`/api/admin/gallery`, `/[id]`, `/bulk-active`, `/reorder`).
- `[x]` Frontend UI: Implemented `/admin/doctors` (Data table, Add/Edit Doctor drawer, reordering, bulk active toggle, deletion modal) and `/admin/gallery` (Data table, Live Before/After case preview drawer, reordering, bulk active toggle, deletion modal).
- `[x]` Security & Authorization: Enforced `Role.ADMIN` guards for all mutation operations (returning HTTP 403 Forbidden) and recorded `AuditLog` entries inside atomic Prisma transactions.
- `[x]` Validation: Pass TypeScript, ESLint, and Prisma validation cleanly with 0 errors.

## Milestone 6.5 — Contact Messages & Audit Log Viewer — FROZEN SPECIFICATION v1.0 (Status: ⏸ Spec Frozen — Implementation Not Started)

**Frozen: 2026-07-31.** No scope changes without a formal spec revision (DEC-025). Incorporates the final production refinements aligned with the hardening patterns established in Milestones 4.5, 5.5, and 6.2–6.4.

### Phase A — Contact Messages Backend (Clean Architecture)

- [x] Validators: `lib/messages/contact-message.validators.ts` — `AdminContactQuerySchema` (search, isRead, assignedToId, dateFrom, dateTo, sortBy, sortOrder, page, pageSize), `UpdateContactMessageStatusSchema` (OCC `expectedUpdatedAt`), `AssignContactMessageSchema`, `BulkContactMessageStatusSchema`.
- [x] Repository: `lib/messages/contact-message.repository.ts` — `findAdminContactMessages`, `findContactMessageById`, `updateContactMessageStatusTx` (OCC), `assignContactMessageTx`, `bulkUpdateContactMessageStatusTx`, `countUnreadContactMessages`.
- [x] Service: `lib/messages/contact-message.service.ts` — assign only to active staff, read/unread/replied transitions, OCC 409 conflicts, atomic AuditLog rows, filter-aware CSV export.
- [x] Controller: `lib/messages/contact-message.controller.ts` — HTTP ↔ service mapping, RBAC via `requireRoleSession`.
- [x] API routes: `app/api/admin/messages/route.ts` (GET list, PATCH bulk), `/[id]` (GET details, PATCH status, DELETE), `/assign` (PATCH), `/export` (GET CSV).
- [x] RBAC: ADMIN + RECEPTIONIST read/mark-read; ADMIN-only assign, reply, delete, export (HTTP 403 otherwise).
- [x] OCC: all mutations carry `expectedUpdatedAt` → HTTP 409 Conflict on stale updates (Milestone 6.2 pattern). Single-row status/assign mutations carry OCC; bulk operations and delete are exempt per the 6.2 bulk precedent (bulk is 404/`updateMany`-guarded, delete is confirm-gated + audited).
- [x] Atomic audit: every mutation writes an `AuditLog` row (`CONTACT_MESSAGE_READ`, `CONTACT_MESSAGE_ASSIGN`, `CONTACT_MESSAGE_REPLIED`, `CONTACT_MESSAGE_DELETE`) inside `prisma.$transaction()`.
- [x] Dashboard integration: extend `getDashboardStats()` with an `unreadMessages` count for the inbox StatCard.

### Phase B — Audit Log Viewer Backend (Read-Only)

- [x] Validators: `lib/audit/audit-log.validators.ts` — `AuditLogQuerySchema` (action, actor email, userId, dateFrom, dateTo, page, pageSize, sort).
- [x] Repository: `lib/audit/audit-log.repository.ts` — `findAuditLogs`, `findAuditLogById`.
- [x] Service: `lib/audit/audit-log.service.ts` — read-only; enforces PII redaction policy (never returns message bodies or phone numbers; email retained as actor reference).
- [x] API route: `app/api/admin/audit-logs/route.ts` (GET), `/[id]` (GET detail), `/export` (GET CSV).
- [x] RBAC: ADMIN-only read; RECEPTIONIST/DOCTOR → HTTP 403.
- [x] Immutability guarantee: no mutation endpoints exist by design — `AuditLog` is append-only (DEC-025).

### Phase C — Contact Messages UI (`/admin/contact`)

- [x] Data table: unread indicator, search, filters (status, assignee, date range), sorting, pagination (reuse `AdminTableWrapper`).- [x] Slide-over drawer: full message, read/reply/assign actions, reply tracking timeline (drawer + confirm dialog patterns from 6.2).
- [x] Bulk actions: floating bar for Mark Read / Mark Unread / Delete (ADMIN) with detailed result summary (6.2 bulk pattern).
- [x] Export: CSV download honoring active filters (6.2 export pattern).
- [x] Loading, empty, and error states with `role="status"` / `aria-live="polite"` (AdminLoadingState / AdminEmptyState).

### Phase D — Audit Log Viewer UI (`/admin/audit-logs`)

- [x] Data table: action badges, actor, IP, timestamp (PKT), filters (action, actor, date range), search, pagination.
- [x] Detail drawer: full event record incl. userAgent; read-only with no mutation affordances.
- [x] CSV export (ADMIN) honoring filters.
- [x] PII-safe rendering: no contact message content, phone numbers, or hashes rendered anywhere.
- [x] Loading, empty, and error states with ARIA support.

### Phase E — Final Production Refinements (baked into v1.0)

- [x] RBAC parity across every route via `requireRole` (HTTP 403, no information leakage).
- [x] OCC on every ContactMessage mutation (HTTP 409) — concurrency safety for multi-staff clinics.
- [x] Mandatory atomic AuditLog rows on every mutation — full compliance trail (6.2/6.4 pattern).
- [x] Server-side pagination, search, filtering, sorting — no client-side DB scanning.
- [x] Filter-aware CSV exports for both modules.
- [x] PII redaction in the Audit Log Viewer — minimum-data principle.
- [x] Reuse of admin UI primitives (AdminTableWrapper, AdminConfirmDialog, AdminLoadingState, AdminEmptyState, drawers) — no bespoke markup.
- [x] ARIA + keyboard accessibility for drawers, bulk bars, and validation errors.
- [x] Local-timezone (PKT) timestamp rendering consistent with the rest of the portal.
- [x] No schema changes required — `ContactMessage` (isRead, readAt, repliedAt, assignedToId) and `AuditLog` fields already present with the required indexes.
- [x] Full validation gate: `npx tsc --noEmit`, `npx eslint`, `npx prisma validate` all clean before milestone closure.

### Phase F — Validation & Verification

- [x] TypeScript: `npx tsc --noEmit` → 0 errors.
- [x] ESLint: `npx eslint .` → 0 errors, exit 0 (27 pre-existing warnings in pre-6.5 modules only; all Phase A–E files lint-clean — see DEC-026).
- [x] Prisma: `npx prisma validate` → schema valid.
- [ ] Manual tests per `.ai/testing.md` Categories 16 (INB-*) and 17 (AUD-*).

### Phase G — Implementation Verification (Complete ✅ 2026-07-31)

Independent implementation verification of Milestone 6.5 against the Frozen Specification v1.0 (DEC-025). All required files, routes, methods, RBAC, OCC, transactions, audit logging, pagination/search/filter/sort, CSV export, and accessibility were verified present and correct. Gaps found during verification were fixed immediately:

- [x] Dashboard integration completed: `getDashboardStats()` now returns `unreadMessages`; `/admin` Contact Messages StatCard shows the live unread count. (Was the outstanding `[ ]` Phase A item.)
- [x] Contact filters: added the missing `dateTo` control — the full date range (`dateFrom` → `dateTo`) is now server-side filterable (backend already supported it; UI only rendered `dateFrom`).
- [x] Bulk action bar: added "Bulk Mark Unread" (backend `mark_unread` already existed; UI only exposed Mark Read / Delete). Matches spec Phase C "Mark Read / Mark Unread / Delete".
- [x] Removed stale "Milestone 6.2/6.3/6.4 will..." placeholder text from `/admin` (all modules are live).
- [x] Re-ran full gate after fixes: `tsc` 0 errors, `eslint` exit 0 (25 pre-existing warnings), `prisma validate` valid.

## Milestone 8 — Production Hardening Audit (Status: ✅ Complete)

Independent full-stack production audit (Architecture, Security, Database, Backend, Frontend, Performance, Accessibility, QA, Documentation) with fixes applied and re-validated.

### Architecture & Housekeeping

- [x] Removed dead `server/index.ts` (depended on uninstalled `express`) and `services/api.ts` (unused).
- [x] Removed stale `.eslintrc.json` (duplicate of flat `eslint.config.mjs`).
- [x] Added `.continue`, `.agents`, `scratch`, `server` to `.gitignore` (`.agents/mcp.json` and `.continue/agents/new-config.json` contained live API keys).
- [x] Expanded `.env.example` with all required variables (`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`, `JWT_SECRET`, `ADMIN_*`, optional `UPSTASH_REDIS_*`).
- [x] Removed stale "Supabase Auth (auth.users)" comment from `prisma/seed.ts` (project uses native bcrypt/JWT).
- [x] Removed dead "Analytics (Upcoming)" nav item from `components/admin/sidebar.tsx`.

### Security — Authentication & Authorization (CRITICAL)

- [x] JWT hardening in `lib/auth/session.ts`: enforce 32-char `JWT_SECRET` in production; dev-only fallback; issuer `anas-dental-services-admin` + audience claims enforced on verify.
- [x] Rewrote `lib/auth/guards.ts` as single source of truth (`requireRole`, `requireAdminSession`, `requireAnyStaffSession`, `requireRoleSession` compat wrapper) — session verify + token role + **DB `isActive` re-check** (was dead code; old `Response|null` signature replaced with throw-based `UnauthorizedError`/`ForbiddenError`).
- [x] Migrated all 7 controllers to shared guards: appointments, messages, audit-logs, clinic-settings, doctors, gallery, services.
- [x] RBAC gap fix: admin appointment routes (`GET /api/admin/appointments`, detail, status/detail/bulk PATCH, `[id]/details`) previously had **no role check** — now `requireAdminSession`/`requireAnyStaffSession` enforced.
- [x] Login hardening: generic `'Invalid email or password.'` for all failures (no account enumeration); timing equalization via dummy bcrypt hash; `auth.controller.ts` throws `ZodError`/`UnauthorizedError` (no catch-all 401).
- [x] Removed `passwordHash` from all doctor/`User` select projections (`lib/doctors/doctor.repository.ts` `safeUserSelect`) — previously leaked via `GET /api/admin/doctors/[id]` and mutation responses.
- [x] CSV formula-injection mitigation (`=`, `+`, `-`, `@`, tab, CR) prefixed with `'` in appointment, contact-message, and audit-log exporters.
- [x] Security headers in `next.config.mjs`: HSTS, X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy; `poweredByHeader: false`.
- [x] Rate limiter: prune in-memory Map beyond 1000 entries; `getIpAddress` prefers `x-real-ip`, else right-most `x-forwarded-for` (anti-spoofing).

### Database & Prisma

- [x] Migration drift fixed: created `prisma/migrations/20260731000000_migration-002-audit-gallery-user-hardening/migration.sql` adding `AuditLog`, `GalleryItem`, `User.failedLoginAttempts`/`lockedUntil`, and 8 missing indexes.
- [x] Schema: added `Appointment.assignedToId` index, `AppointmentStatusHistory(appointmentId, createdAt)` index, `ContactMessage.assignedToId` index; explicit `onDelete` rules (Restrict on service/appointment deps, SetNull on assignee/actor).
- [x] Decimal consistency: `getServiceDetails` and `getAdminAppointmentDetails` return `price` as `Number`.

### Frontend, Performance & Accessibility

- [x] Removed full-page reloads: `site-header.tsx` Book Appointment → `<Link>`, `app/services/page.tsx` → `<Link>`; `tel:` links retained as anchors in footer.
- [x] Hydration-mismatch fixes: footer/home copyright year handled with module constant + `suppressHydrationWarning`.
- [x] Sitemap determinism: `lastModified` is a static date instead of `new Date()`.
- [x] Wizard correctness: fixed timezone day-shift in `new Date('YYYY-MM-DD')` parsing via `lib/format.ts` `formatAppointmentDate`; removed false "confirmation email" claim; corrected placeholder phone `0300-1234567` → `0303-6400032`.
- [x] Accessibility: footer `text-brand-soft` (#76C7B7) low-contrast labels → `text-brand-600`; mobile-nav `aria-controls` + panel id; Tooltip `aria-describedby` wiring; bulk-action-bar verified (`role="status"`/`aria-live="polite"`).

### Validation Gate (post-fix)

- [x] `npx tsc --noEmit` → 0 errors.
- [x] `npx eslint .` → 0 errors, exit 0 (25 pre-existing warnings in pre-6.5 modules only).
- [x] `npx prisma validate` → schema valid.
- [ ] **Out of scope (manual):** rotate `JWT_SECRET` in live `.env`; rotate exposed API keys in `.agents`/`.continue`; apply migration 002 to Supabase (`prisma migrate deploy` or SQL Editor).

## Milestone 6.6 — Public Content Integration — FROZEN SPECIFICATION v1.0 (Status: ✅ CLOSED 2026-07-31, DEC-031)

**Frozen: 2026-07-31 (DEC-029).** Public website now renders live DB data (`/services`, `/doctors`, `/gallery`, home services preview) reflecting admin edits from Milestones 6.3/6.4. No schema changes.

### Phase A — Public Content Layer (`lib/public/`)

- [x] `lib/public/public-content.dtos.ts` — `PublicServiceDTO`, `PublicDoctorDTO`, `PublicGalleryItemDTO` whitelists + `resolvePublicImageUrl()` (https-only / `/`-relative; rejects `http://`, `javascript:`, `data:`, `//`).
- [x] `lib/public/public-content.validators.ts` — `PublicGalleryQuerySchema` (optional validated `category`, max 50).
- [x] `lib/public/public-content.repository.ts` — `listActiveServices()`, `listActiveDoctors()`, `listActiveGalleryItems()` with whitelisted selects, `isActive` filters, deterministic ordering; doctor select never includes `passwordHash`/`email`/`role`.
- [x] `lib/public/public-content.service.ts` — DTO mapping (slug derivation with collision suffix for doctors/gallery, price→Number, image URL policy) + `unstable_cache` wrappers `getActiveServices`/`getActiveDoctors`/`getActiveGalleryItems`.
- [x] `lib/public/public-content.controller.ts` — `GET /api/services` via `withErrorHandler`; no auth (public read); no rate limit (DEC-017).

### Phase B — Public API Route

- [x] `app/api/services/route.ts` — `GET` returns `{ success: true, data: PublicServiceDTO[] }`; `Cache-Control: public, s-maxage=300, stale-while-revalidate=60`; no mutation methods (405 by absence).

### Phase C — Server-Rendered Public Pages

- [x] `app/services/page.tsx` — server component via `getActiveServices()`; slug→icon map; full metadata (canonical `/services`, OG, Twitter) + JSON-LD `ItemList` of `DentalService`; public empty state.
- [x] `app/doctors/page.tsx` — server component via `getActiveDoctors()`; lead + team rendered from DTOs (live image/specialty/bio/yearsOfExperience) with null-fallbacks; "More team profiles coming soon" retained only when exactly 1 doctor; metadata + JSON-LD `ItemList` of `Physician`.
- [x] `app/gallery/page.tsx` — converted `'use client'` → server component (exports metadata; canonical `/gallery`, no JSON-LD per §9.2); renders `<GalleryGrid initialItems={...} />`.
- [x] `components/public/gallery-grid.tsx` — client component: `aria-pressed` category filters, `<button>` cards (no `<a href="#">`), `next/image` (`fill` + `sizes`), before/after figures, `EmptyState` fallback; filters the prop array (no API fetch).
- [x] `components/public/empty-state.tsx` — shared accessible empty state (`role="status"`).

### Phase D — Home Services Preview + Cache Invalidation

- [x] `components/public/services-preview.tsx` — client component fetching `GET /api/services` on mount; loading skeleton; error + retry (`role="alert"`); `EmptyState`; `next/image` service images; slug→icon fallback map; optional `onLearnMore` prop.
- [x] `sections/home.tsx` — hardcoded `services` map replaced with `<ServicesPreview onLearnMore={() => smoothScroll('contact')} />`; testimonials remain placeholders pending M6.7.
- [x] Admin services/doctors/gallery (`dental-service.service.ts`, `doctor.service.ts`, `gallery.service.ts`) — `revalidateTag(PUBLIC_CONTENT_TAGS.*)` (`public:services`/`public:doctors`/`public:gallery`) after every mutation (create, update, reorder, bulk-active, delete).

### Phase E — Image Optimization Debt

- [x] `components/admin/gallery/gallery-table.tsx` (thumbnail), `gallery-drawer.tsx` (before/after previews) — `<img>` → `next/image` (`fill` + sized containers; `unoptimized` for remote hosts).
- [x] `components/ui/avatar.tsx` — raw `<img>` → `next/image` (width/height from `size`); eslint-disable header removed.
- [x] `next.config.mjs` — `images.remotePatterns` extended with `vclnguesoalqhhokgoln.supabase.co` (Supabase Storage) alongside `images.unsplash.com`; no wildcard entries.
- [x] Admin validators — `lib/validation/image-url.ts` shared `imageUrlSchema`/`optionalImageUrlSchema`; `imageUrl`/`beforeUrl`/`image` tightened to `https`/`/images/` (Section 6.3) in `gallery.validators.ts`, `doctor.validators.ts`, `dental-service.validators.ts`.
- [x] All `@next/next/no-img-element` warnings eliminated (verification §13 "no `<img>` tags remain").

### Phase F — Validation & Docs

- [x] `npx tsc --noEmit` → 0 errors.
- [x] `npx eslint .` → exit 0, 0 errors (22 pre-existing `no-explicit-any` warnings in pre-6.6 modules only; all `no-img-element` warnings eliminated).
- [x] `npx prisma validate` → schema valid.
- [x] Updated `.ai/tasks.md`, `.ai/progress.md`, `.ai/decisions.md` (DEC-029), `.ai/testing.md` (Category 18 PUB-CNT-*), `walkthrough.md`.
- [x] Independent implementation verification (Phase G below): verified against the Frozen Spec v1.0, gaps fixed, gate re-run green.

### Phase G — Implementation Verification (Complete ✅ 2026-07-31)

Independent implementation verification of Milestone 6.6 against the Frozen Specification v1.0 (DEC-029). Verified files, DTO whitelists, repository projections, `unstable_cache` wrappers, API route, server pages, image policy, cache invalidation, metadata/JSON-LD, a11y, and Phase E image debt. Gaps found during verification were fixed immediately:

- [x] Root-layout JSON-LD (`app/layout.tsx`) still used placeholder business data (`+923001234567`, "Main Boulevard, Gulberg"). Fixed to verified client facts per §9.3: telephone `+923036400032`, street address "Near KM Boys & Girls Hostel, Retti Gun Road", Lahore; removed unverified `geo` block; opening hours aligned to the public contact page (Mon–Fri 10:00–20:00, Sat 10:00–16:00).
- [x] `resolvePublicImageUrl` (`lib/public/public-content.dtos.ts`) accepted protocol-relative `//` URLs (matched the `/`-relative branch) despite §6.3 explicitly rejecting them. Now rejects `//...` while still accepting root-relative `/images/...` paths.
- [x] `/doctors` empty state rendered plain `<Text>` instead of the shared `role="status"` `EmptyState` (spec §10/§13 requires it on all three pages). Switched to `<EmptyState>`.
- [x] `/doctors` JSON-LD `ItemList` rendered even with 0 doctors; now gated to `doctors.length > 0` per §9.2.
- [x] `/doctors` lead card did not render the DTO `qualifications` field (spec Phase C: "qualifications rendered from DTOs with null-fallbacks"). Added a Qualifications block with null-fallback.
- [x] Gallery category filter buttons lacked `aria-controls` referencing the grid container (spec §10). Added `aria-controls="gallery-grid"`.
- [x] Re-ran full gate after fixes: `tsc` 0 errors, `eslint` exit 0 (22 pre-existing warnings in pre-6.6 modules only), `prisma validate` valid.

### Phase H — Milestone Close (Closed ✅ 2026-07-31)

- [x] Final audit of the audit-horizon items: root-layout JSON-LD already real `DentalClinic` (no placeholder), `/doctors` EmptyState + JSON-LD gate + qualifications block present, gallery `aria-controls` present, `resolvePublicImageUrl` rejects protocol-relative `//`.
- [x] `components/ui/avatar.tsx` — added `isRemoteImage` + `unoptimized` on the `next/image` branch so any `https://` host passing the §6.3 validators but absent from `remotePatterns` cannot throw at runtime (matches the established pattern in gallery-grid/services-preview/gallery-table/gallery-drawer).
- [x] Full validation gate re-run after final edit: `tsc` 0 errors, `eslint` exit 0 (22 pre-existing warnings in pre-6.6 modules only), `prisma validate` valid.
- [x] Milestone close recorded: `.ai/tasks.md` (this phase), `.ai/progress.md`, `.ai/decisions.md` (**DEC-031**), `walkthrough.md`.
- [x] Milestone 6.6 closed per Definitions of Done (§16). Remaining follow-ups are the manual E2E suite (`.ai/testing.md` Category 18 PUB-CNT-*) which require a live DB/network.

---

## Milestone 6.7 — Public Booking Experience

### Phase A — Public Clinic Info Endpoint ✅

- [x] `lib/public/clinic-info.dtos.ts` — `PublicClinicInfoDTO` whitelist (openTime, closeTime, slotDuration, workingDays, holidays).
- [x] `lib/public/clinic-info.repository.ts` — `getClinicInfoRow()` reuses `getClinicSettings()` + direct `prisma.clinicHoliday.findMany` (future dates, ordered, take 90).
- [x] `lib/public/clinic-info.service.ts` — `getPublicClinicInfo` via `unstable_cache` (tag `public:clinic-info`, TTL 300s); exports `PUBLIC_CLINIC_INFO_REVALIDATE` and `PUBLIC_CLINIC_INFO_TAG`.
- [x] `lib/public/clinic-info.controller.ts` — `handleGetClinicInfo()` returns `{ success: true, data }` with `Cache-Control` header.
- [x] `app/api/clinic-info/route.ts` — `GET = withErrorHandler(handleGetClinicInfo)`.

### Phase B — Availability API Performance ✅

- [x] `lib/appointments/appointment.service.ts` — `getAvailableSlots` wrapped with `unstable_cache` (tag `public:availability`, TTL 60s, key `['public', 'availability']`).
- [x] `lib/appointments/appointment.service.ts` — `revalidateTag(AVAILABILITY_CACHE_TAG)` called after successful booking transaction.
- [x] `lib/appointments/appointment.controller.ts` — `handleGetAvailability` returns `Cache-Control: public, s-maxage=60, stale-while-revalidate=30`.

### Phase C — Booking Wizard UX & Resilience ✅

- [x] `components/wizard/step-review.tsx` — API error mapping (409 → slot unavailable + auto-navigate to Date & Time; 422 → friendly validation; 429 → retry message; no raw server errors). Replaced hardcoded `+05:00` with `PKT_OFFSET_HOURS` from `@utils/datetime`.
- [x] `utils/datetime.ts` — Added `export const PKT_OFFSET_HOURS = 5`; derived `PKT_OFFSET_MS` from it. Removed duplicate `const PKT_OFFSET_HOURS = 5` from `appointment.service.ts`.
- [x] `components/wizard/step-success.tsx` — Replaced hardcoded phone/address with `CLINIC_PHONE_DISPLAY`/`CLINIC_ADDRESS`/`CLINIC_EMAIL` from `@constants/clinic`. Added "Copy Appointment Number" button (clipboard API). Added `aria-live="polite"` to confirmation section. Added email display.
- [x] `components/wizard/appointment-wizard.tsx` — Focus management: after every step transition, keyboard focus moves to the new step heading. Added `onRetryBooking` callback for 409 recovery.
- [x] `components/wizard/step-datetime.tsx` — Added `role="status"` and `aria-live="polite"` to Loading, No slots, Slots loaded, and Error state containers.

### Phase D — Final Validation & Milestone Close ✅

- [x] `npx tsc --noEmit` → 0 errors.
- [x] `npx eslint .` → exit 0, 0 errors (pre-existing warnings only).
- [x] `npx prisma validate` → schema valid.
- [x] Architectural review: no duplicate timezone constants, no hardcoded clinic phone/address/email in wizard, booking cache tag functions, clinic-info endpoint compiles, no raw server errors in wizard, no accessibility regressions, no circular imports, no unused imports, no dead code.
- [x] Documentation updated: `.ai/tasks.md`, `.ai/progress.md`, `.ai/decisions.md` (DEC-032–DEC-035), `.ai/testing.md` (Category 19 PUB-BKG), `walkthrough.md`.
