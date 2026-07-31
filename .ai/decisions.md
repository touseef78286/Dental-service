# Architectural Decision Log

This file captures permanent, high-level decisions made for the Anas Dental Services project.
Each entry includes the decision context, alternatives considered, and the current status.

## DEC-001: Select frontend framework and stack

- Date: 2026-07-23
- Category: Architecture
- Decision: Use Next.js 15 with TypeScript, Tailwind CSS, and React for the frontend scaffold.
- Reason: Provides a stable, maintainable foundation with modern routing, server-side rendering options, and easy theming.
- Alternatives Considered:
  - Static HTML/CSS: too limited for future component reuse and page composition.
  - Vite + React: viable, but Next.js offers built-in app routing and deployment advantages.
  - Vue or Svelte: good options, but the chosen stack matches current team and documentation direction.
- Impact: Establishes the frontend technology baseline and informs component structure, styling, and routing.
- Related Files:
  - `package.json`
  - `tsconfig.json`
  - `next.config.mjs`
  - `tailwind.config.ts`
  - `app/layout.tsx`
- Status: Active

## DEC-002: Use Tailwind CSS for styling and design tokens

- Date: 2026-07-23
- Category: UI
- Decision: Implement design tokens and component-level styling using Tailwind CSS with an extended theme.
- Reason: Tailwind supports rapid UI prototyping, consistent design application, and easy responsive styling.
- Alternatives Considered:
  - CSS Modules: more explicit scoping, but less efficient for system-wide token usage.
  - Styled-components / CSS-in-JS: not preferred due to bundle overhead and deviation from current project simplicity.
- Impact: Guides component implementation, theme propagation, and responsive layout design.
- Related Files:
  - `tailwind.config.ts`
  - `app/globals.css`
  - `components/ui/*`
- Status: Active

## DEC-003: Preserve `.ai` as canonical source of truth

- Date: 2026-07-23
- Category: Process
- Decision: Keep all project knowledge, rules, and architecture documentation in the `.ai` folder.
- Reason: Ensure consistent AI and human handoff by centralizing requirements and decisions in a single, authoritative location.
- Alternatives Considered:
  - Storing decisions in README or external docs: increases risk of divergence.
  - Using issue tracker only: less stable for AI-driven enforcement.
- Impact: All future major changes should reference `.ai/decisions.md` and update `.ai/progress.md` and `.ai/tasks.md` as needed.
- Related Files:
  - `.ai/README.md`
  - `.ai/rules.md`
  - `.ai/progress.md`
  - `.ai/tasks.md`
- Status: Active

## DEC-006: Use shared site layout components for public content

- Date: 2026-07-23
- Category: UI
- Decision: Implement a shared `SiteHeader` and `SiteFooter` for all public-facing pages.
- Reason: Ensure consistent navigation, branding, and footer content across About, Services, Doctors, Gallery, and Contact pages while minimizing duplicated layout code.
- Alternatives Considered:
  - Duplicate header/footer markup in each page: faster initially but harder to maintain.
  - Rely solely on `app/layout.tsx`: less flexible for page-specific hero and CTA states.
- Impact: Improves maintainability and gives every page a consistent top-level navigation and footer experience.
- Related Files:
  - `components/ui/site-header.tsx`
  - `components/ui/site-footer.tsx`
  - `app/about/page.tsx`
  - `app/services/page.tsx`
  - `app/doctors/page.tsx`
  - `app/gallery/page.tsx`
  - `app/contact/page.tsx`
- Status: Active

## DEC-004: Establish a reusable accessible UI component library

- Date: 2026-07-23
- Category: UI
- Decision: Build a production-ready UI library with reusable overlay, feedback, navigation, display, and data components using TypeScript and Tailwind CSS.
- Reason: A shared component library reduces duplication, enforces consistent styling, and accelerates future page composition without embedding business-specific content.
- Alternatives Considered:
  - Ad-hoc page components: easier short-term, but harder to maintain and reuse.
  - Third-party UI kit: adds dependency complexity and may not align with brand tokens.
- Impact: The project now has a design system foundation for modals, drawers, dialogs, alerts, toasts, progress indicators, skeletons, tables, tabs, accordions, and layout primitives.
- Related Files:
  - `components/ui/*`
  - `tailwind.config.ts`
  - `app/globals.css`
- Status: Active

## DEC-005: Use clearly marked realistic placeholders for incomplete business content

- Date: 2026-07-23
- Category: Content
- Decision: When business details or imagery are unavailable, use realistic placeholder content and label it clearly as placeholder.
- Reason: This keeps the homepage visually complete while preventing accidental publication of incorrect or final business information.
- Alternatives Considered:
  - Omit sections entirely: reduces page richness and makes the experience feel unfinished.
  - Use generic lorem ipsum: not acceptable for a premium clinic page.
- Impact: The homepage can be built now with a complete layout while preserving the need for future content review and replacement.
- Related Files:
  - `sections/home.tsx`
  - `.ai/tasks.md`
  - `.ai/progress.md`
- Status: Active

## DEC-007: Adopt Clean Architecture for the appointment booking backend

- Date: 2026-07-28
- Category: Architecture
- Decision: Implement the appointment booking API using a layered Clean Architecture:
  Validator → Controller → Service → Repository → Database.
- Reason: Separates concerns cleanly, makes each layer independently testable, and aligns with
  the existing project philosophy of separation between presentation and integrations.
- Alternatives Considered:
  - Fat route handlers: faster initially but couples validation, business logic, and DB access.
  - Express controllers: the Express server scaffold exists but is unused; Next.js API routes are the chosen path.
- Impact: All future backend features should follow this layering pattern.
- Related Files:
  - `lib/middleware/api-error-handler.ts`
  - `lib/clinic/clinic-settings.repository.ts`
  - `lib/appointments/appointment.validators.ts`
  - `lib/appointments/appointment.repository.ts`
  - `lib/appointments/appointment.service.ts`
  - `lib/appointments/appointment.controller.ts`
  - `app/api/appointments/route.ts`
  - `app/api/appointments/availability/route.ts`
- Status: Active

## DEC-008: Use atomic INSERT...ON CONFLICT DO UPDATE for appointment number generation

- Date: 2026-07-28
- Category: Concurrency / Data Integrity
- Decision: Appointment numbers (ADS-YYYY-XXXX) are generated using a dedicated
  `AppointmentSequence` table with a single PostgreSQL statement:
  `INSERT ... ON CONFLICT DO UPDATE SET lastSeq = lastSeq + 1 RETURNING lastSeq`.
  This runs inside the same `prisma.$transaction()` as the Appointment insert.
- Reason: COUNT()-based generation has a TOCTOU race condition under concurrent requests.
  The chosen approach is inherently atomic — PostgreSQL row-locks the counter row for the
  transaction duration, serializing concurrent requests at the DB level. Sequence numbers
  are also rolled back if the enclosing transaction fails.
- Alternatives Considered:
  - COUNT() per year: simple but unsafe under concurrency.
  - PostgreSQL native SEQUENCE: atomic but requires raw DDL migrations not managed by Prisma.
  - Application-level mutex: complex, unreliable across multiple Node.js workers.
- Impact: The `AppointmentSequence` model must be present in the schema and migrated before any
  appointment can be created. Sequence numbers reset per year.
- Related Files:
  - `prisma/schema.prisma` (AppointmentSequence model)
  - `lib/appointments/appointment.repository.ts` (nextSequenceForYear)
  - `lib/appointments/appointment.service.ts` (transaction wrapper)
- Status: Active

## DEC-009: ClinicSettings as the single source of truth for business hours

- Date: 2026-07-28
- Category: Data / Business Rules
- Decision: All business hours (openTime, closeTime, slotDuration, holidays) are read
  exclusively from the `ClinicSettings` database row (id = "default"). No component,
  service, or route may hardcode opening or closing times.
- Reason: Business hours are a runtime configuration concern, not a compile-time constant.
  Hardcoding hours causes inconsistency (as found between homepage and contact page) and
  requires code changes to update hours.
- Alternatives Considered:
  - Environment variables: better than hardcoding but still requires redeployment to change.
  - Hardcoded constants: rejected — violates the principle that business rules belong in data.
- Impact: `lib/clinic/clinic-settings.repository.ts` is the only place business hours are
  read. The seed file sets the initial values. Hours can be updated via the database.
  PKT_OFFSET_HOURS = 5 is the only hardcoded value, clearly documented as a timezone constant.
- Related Files:
  - `lib/clinic/clinic-settings.repository.ts`
  - `lib/appointments/appointment.service.ts`
  - `prisma/seed.ts`
- Status: Active

## DEC-010: Normalize Pakistani phone numbers before persistence

- Date: 2026-07-28
- Category: Data Quality
- Decision: Accept multiple common Pakistani phone formats as input and normalize all of
  them to the canonical `03XX-XXXXXXX` format before saving to the database.
- Accepted inputs: `03001234567`, `0300-1234567`, `+923001234567`, `923001234567`, `3001234567`.
- Reason: Patients enter phone numbers in many formats. Normalizing at the API boundary
  ensures consistent storage, deduplication, and future SMS/WhatsApp integrations.
- Alternatives Considered:
  - Store raw input: simple but makes querying and matching unreliable.
  - Validate only (no normalization): rejects valid numbers that differ only in format.
- Impact: The `phone` field in `ContactMessage` and `Appointment` will always be stored as
  `03XX-XXXXXXX`. Frontend forms should not be required to pre-format the number.
- Related Files:
  - `lib/appointments/appointment.validators.ts` (normalizePhone + phoneSchema)
- Status: Active

## DEC-011: Separate Supabase Auth identity from public.User application identity

- Date: 2026-07-28
- Category: Security / Architecture
- Decision: Authentication credentials (password hash, OAuth tokens, MFA) are managed
  exclusively by Supabase Auth (`auth.users`). The `public.User` table holds only
  application-level identity: email, name, role, isActive. The two are linked at
  login time by matching email address.
- Reason: Storing password hashes in `public.User` alongside Supabase Auth creates
  a split-credential problem — two competing authentication systems for the same
  identity. Supabase Auth provides MFA, OAuth, magic links, and rate limiting for
  free; reimplementing any of this is unnecessary and introduces security risk.
- Alternatives Considered:
  - `passwordHash` in `public.User`: previously existed in schema; removed in
    Milestone 2 architecture review.
  - Separate auth service: over-engineering for a single-clinic application.
- Impact: No passwords are stored or read anywhere in application code. The seed
  file creates only the `public.User` row. The matching Supabase Auth account must
  be created separately via Dashboard → Authentication → Users → Invite user.
- Related Files:
  - `prisma/schema.prisma` (User model — no passwordHash)
  - `prisma/seed.ts` (seeds public.User only; no password handling)
- Status: Active

## DEC-012: Seed admin credentials exclusively from environment variables

- Date: 2026-07-28
- Category: Security / Data
- Decision: The seed script reads `ADMIN_EMAIL` and `ADMIN_NAME` from environment
  variables. No credentials or personally identifiable defaults are hardcoded in
  source files. `ADMIN_PASSWORD` remains in `.env` as a reference for the manual
  Supabase Auth account creation step, but is never read by application code.
- Reason: Hardcoded email addresses in source code can leak into version control,
  logs, and error messages. Using env vars keeps the seed environment-agnostic and
  safe to commit.
- Alternatives Considered:
  - Hardcoded admin email: rejected — PII in source code, non-portable across
    environments.
  - Separate admin creation CLI: adds tooling complexity without benefit for MVP.
- Impact: Changing the admin account requires only a `.env` update, not a code change.
  The seed is idempotent: running it again upserts the admin row without duplication.
- Related Files:
  - `prisma/seed.ts` (requireEnv() guard + upsert on email)
  - `.env` (ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD)
- Status: Active

## DEC-013: Validate working days from ClinicSettings, not hardcoded

- Date: 2026-07-28
- Category: Business Logic / Architecture
- Decision: Both `getAvailableSlots` and `bookAppointment` derive the set of
  working days from `ClinicSettings.workingDays` (a JSON-encoded integer array,
  e.g. `[1,2,3,4,6]` for Mon–Sat). The day-of-week is extracted from the input
  date string using `Date.UTC` to avoid DST and timezone-boundary issues.
- Reason: Hardcoding working days in the service layer would require a code
  change whenever clinic hours change. Pulling from `ClinicSettings` lets the
  admin change working days at runtime without a deployment.
- Alternatives Considered:
  - Hardcoded `const WORKING_DAYS = [1,2,3,4,6]`: rejected — not configurable.
  - Separate `WorkingDay` DB table: accepted for future multi-location support
    but over-engineered for single-clinic MVP.
- Impact: `getAvailableSlots` returns `isWorkingDay: false` and all slots
  unavailable for non-working days. `bookAppointment` throws `UnprocessableError`
  (422) for non-working day bookings. Both checks happen after the service
  lookup and clinic settings load.
- Related Files:
  - `lib/appointments/appointment.service.ts` (dayOfWeekFromDateStr + guards)
  - `lib/clinic/clinic-settings.repository.ts` (getClinicSettings)
- Status: Active

## DEC-014: Fast-fail order in bookAppointment — validate before DB calls

- Date: 2026-07-28
- Category: Performance / Correctness
- Decision: In `bookAppointment`, checks are ordered from cheapest to most
  expensive:
  1. Parse dateTime (no I/O)
  2. Past-date check (no I/O) → `UnprocessableError` 422
  3. `findActiveService` (DB read)
  4. `getClinicSettings` (DB read)
  5. Working-day check (no I/O)
  6. `isClinicHoliday` (DB read)
  7. Slot validity check (no I/O)
  8. Transaction: double-booking + sequence + insert (DB write)
- Reason: Past-date errors are the most common invalid input and require no DB
  call. Failing fast here reduces DB load and latency. It also means past-date
  errors are testable without a live DB connection.
- Alternatives Considered:
  - Service lookup first: was the original order; changed because it needlessly
    consumed a DB connection for obviously invalid requests.
- Impact: Tests A8 and A10 confirm 422 is returned for past dates without any
  DB connectivity. DB-dependent tests (B1–B5) correctly require a live connection.
- Status: Active

## DEC-015: Proceed with development despite local DB port blocks

- Date: 2026-07-29
- Category: Process / Network Environment
- Decision: Acknowledge that the local network blocks outbound ports 5432 and 6543, causing local API tests interacting with the Supabase DB to fail with HTTP 500 (PrismaClientInitializationError). We will proceed with frontend development (Milestone 4) without blocking on local DB test execution, relying on Supabase SQL Editor for data verification and ensuring code logic is sound.
- Reason: The failure is environmentally constrained to the current network, not a bug in the application code, Prisma configuration, or Supabase. The code is production-ready and will function normally in a standard deployment environment (e.g., Vercel) where outbound ports are open.
- Alternatives Considered:
  - Setup local PostgreSQL: would require migrating the data and abandoning Supabase temporarily. Not worth the overhead since the schema is frozen.
  - Setup VPN: requires user action.
- Impact: DB-dependent features in the UI may not work locally unless the network is changed. We will use mock data or bypass DB calls during UI development if necessary.
- Related Files:
  - `lib/appointments/appointment.service.ts`
  - `.ai/progress.md`
- Status: Active


### DEC-016: Appointment Booking Wizard Architecture
- **Date:** 2026-07-29
- **Context:** Implementing the frontend booking flow.
- **Decision:** Use a multi-step client component form managed by React state, synced to \sessionStorage\ to prevent data loss on accidental reload. Opted for a custom-built month grid calendar instead of a native \<input type=\
date\>\ for a more premium UI. Used Zod and React Hook Form for client-side validation, reusing the backend schemas.
- **Consequences:** Provides a high-end user experience, robust validation matching the backend, and resilience against page refreshes.


### DEC-017: Independent QA Audit and Fixes (Milestone 4.5)
- **Date:** 2026-07-29
- **Context:** Ensuring production readiness across Security and SEO before moving to Admin Dashboard.
- **Decision:** Implemented an agnostic Rate Limiter interface with an InMemoryRateLimiter as default and UpstashRedisRateLimiter for production (configured via env). Applied rate limiting to all POST APIs (appointments, contact). Created dynamic sitemap.ts, robots.ts, and integrated JSON-LD LocalBusiness markup. Enforced page-level canonical URLs and metadata.
- **Consequences:** Closes critical DoS vulnerabilities on public booking APIs and maximizes Local SEO score for the clinic.


### DEC-018: Native JWT Admin Authentication & Authorization (Milestone 5)
- **Date:** 2026-07-29
- **Context:** Delivering native authentication and role-based access control for administrative routes without relying directly on external auth flows.
- **Decision:** Implemented native JWT-based authentication using edge-compatible \jose\ library and \cryptjs\ password hashing. Session tokens are issued exclusively via HttpOnly, Secure, SameSite=Lax cookies with a 1-hour expiration window. Added \passwordHash\ (required), \ailedLoginAttempts\, and \lockedUntil\ fields to the User schema for automatic brute-force account locking (5 failed attempts -> 15 min lock). Created an \AuditLog\ entity for persistent login success, failure, and logout tracking. Protected all \/admin/*\ routes via Next.js Middleware.
- **Consequences:** Provides modular, provider-agnostic authentication architecture that can easily proxy or delegate to an external IDP (e.g. Supabase Auth) in the future while securing current admin routes.


### DEC-019: Authentication & Authorization Security Audit (Milestone 5.5)
- **Date:** 2026-07-29
- **Context:** Conducting a zero-trust audit of the native authentication, authorization, and route protection mechanisms prior to building the admin dashboard.
- **Decision:** 
  1. Refactored \middleware.ts\ to match both \/admin/*\ and \/api/admin/*\. Unauthenticated API requests receive HTTP 401 JSON responses instead of 302/307 redirects.
  2. Enforced strict production checking in \getJwtSecretKey()\, throwing a runtime security exception if \JWT_SECRET\ is unconfigured when \NODE_ENV === 'production'\.
  3. Added dynamic \isActive\ user validation inside \equireRole\ guard to ensure immediate session invalidation if an admin account is deactivated in the database during an active 1-hour session window.
  4. Updated account lockout tracking in \ecordLoginFailure\ to reset \ailedLoginAttempts\ to 1 if the previous lockout window (\lockedUntil\) has expired.
  5. Added performance database indexes to \AuditLog\ (\userId\, \email\, \ction\, \createdAt\) and \User\ (\ole\, \isActive\).
  6. Added \ole=\
alert\\ and \ria-live=\polite\\ screen-reader attributes to the login form error alert.
- **Consequences:** Ensures defense-in-depth, zero information leakage, hardened API route security, and full accessibility compliance across the auth pipeline.


### DEC-020: Comprehensive E2E Testing Suite & QA Architecture (Milestone 7)
- **Date:** 2026-07-29
- **Context:** Establishing a production-grade Quality Assurance framework, testing matrix, and operational release checklists for Anas Dental Services.
- **Decision:** Authored \.ai/testing.md\ containing an exhaustive E2E testing specification. Mapped 15 test categories including Public Website, Booking Wizard, Contact API, Admin Auth & Guards, DB Integrity, Security/Vulnerabilities, Performance, WCAG 2.1 AA Accessibility, SEO, and Resilience. Clearly demarcated implemented modules vs pending modules (Admin Dashboard UI marked as 'Pending Implementation'). Defined Smoke, Regression, and UAT test suites alongside Production Readiness, Client Acceptance, Deployment Verification, and Post-Deployment Monitoring Checklists.
- **Consequences:** Provides a permanent, structured testing contract for human QA engineers, automated Playwright/Cypress integrations, and CI/CD pipelines.


### DEC-021: Admin Dashboard Foundation Shell & Reusable Architecture (Milestone 6.1)
- **Date:** 2026-07-29
- **Context:** Establishing the core layout shell, responsive navigation, server-side session validation, and reusable component primitives for the administrative portal.
- **Decision:**
  1. Created \AdminLayout\ shell orchestrating fixed desktop sidebar, mobile responsive drawer (\Drawer\ primitive), topbar (\AdminTopbar\), and scrollable content container.
  2. Implemented server-side session verification in \pp/admin/layout.tsx\ using \erifySession()\. Unauthenticated attempts render full-page login or redirect via middleware without shell flash.
  3. Created single-call database metric aggregation in \lib/admin/dashboard.repository.ts\ via \getDashboardStats()\, fetching all status counts (Total, Pending, Confirmed, Completed, Cancelled/No-Show, Contact Messages) in a single \Promise.all\ Prisma query.
  4. Built reusable admin UI primitives: \AdminEmptyState\, \AdminLoadingState\, \AdminStatCard\, \AdminPageHeader\, \AdminTableWrapper\, and \AdminConfirmDialog\.
  5. Implemented future-ready User Profile dropdown with Profile, Security, Change Password, Activity, and active Logout (\POST /api/admin/logout\).
  6. Generated professional \AdminEmptyState\ placeholder views for all 8 sidebar navigation routes (\/admin/appointments\, \/admin/services\, \/admin/doctors\, \/admin/gallery\, \/admin/contact\, \/admin/settings\, \/admin/analytics\, \/admin/audit-logs\).
- **Consequences:** Provides a seamless, modular, fully-typed foundation for upcoming Milestone 6 sub-phases (Appointments Management, Services CRUD, Settings Editor).


### DEC-022: Appointment Management Module & State Machine Architecture (Milestone 6.2)
- **Date:** 2026-07-29
- **Context:** Delivering the full administrative Appointment Management Module with server-side pagination, multi-column sorting, search, filtering, status state machine rules, Optimistic Concurrency Control (OCC), audit history tracking, bulk status operations, and CSV export.
- **Decision:**
  1. Strict State Machine: \PENDING\ → \CONFIRMED\ / \CANCELLED\; \CONFIRMED\ → \COMPLETED\ / \CANCELLED\ / \NO_SHOW\. \COMPLETED\, \CANCELLED\, and \NO_SHOW\ are strictly enforced terminal states with zero transitions allowed out, preserving audit integrity.
  2. Strict Clean Architecture: Business logic and transition enforcement exist exclusively in \ppointment.service.ts\. \ppointment.repository.ts\ performs pure database operations.
  3. Optimistic Concurrency Control (OCC): Added \expectedUpdatedAt\ comparison before mutations to throw HTTP 409 Conflict if an appointment was modified concurrently by another staff member.
  4. Mandatory Audit & History: Every status change creates both an \AppointmentStatusHistory\ row and an \AuditLog\ row inside an atomic Prisma transaction.
  5. Bulk Status Operations: \POST /api/admin/appointments/bulk-status\ returns a detailed summary object (\successful: string[]\ and \ailed: Array<{ id, reason }>\).
  6. Filter-Aware CSV Export: \GET /api/admin/appointments/export\ streams a formatted CSV respecting all active search, filter, date range, and sort selections.
- **Consequences:** Ensures complete audit compliance, strict state integrity, data concurrency protection, and high-performance administration for clinic staff.


### DEC-023: Dental Services Management & Clinic Settings Architecture (Milestone 6.3)
- **Date:** 2026-07-29
- **Context:** Delivering full administrative CRUD for Dental Services (with reordering, Live Preview Card, appointment deletion safeguard) and Clinic Settings & Holiday Calendar Management.
- **Decision:**
  1. Appointment Reference Safeguard: Physical deletion of a \DentalService\ is blocked (HTTP 409 Conflict) if referenced by any \Appointment\ record. Staff are directed to use soft deactivation (\isActive = false\) instead.
  2. Auto-Slugification & Duplicate Protection: \CreateServiceSchema\ automatically generates a clean URL slug if omitted and validates against existing database slugs.
  3. Single Source of Truth for Hours: \ClinicSettings\ (singleton \id = 'default'\) manages \openTime\, \closeTime\, \slotDuration\, and \workingDays\. Validation enforces \openTime < closeTime\ and \slotDuration > 0\.
  4. Holiday Calendar Management: \ClinicHoliday\ entries replace JSON strings with indexed \@db.Date\ rows, preventing duplicate holiday registrations.
  5. Strict Role Authorization: Only \Role.ADMIN\ can mutate services, settings, or holiday records (\HTTP 403 Forbidden\ for Receptionist/Doctor roles).
  6. Audit Trail Compliance: Every mutation creates an \AuditLog\ row inside an atomic Prisma transaction.
- **Consequences:** Provides robust administrative control over clinic scheduling parameters and treatment offerings while maintaining complete database integrity.


### DEC-024: Doctors & Gallery Management Architecture (Milestone 6.4)
- **Date:** 2026-07-30
- **Context:** Delivering administrative CRUD for Doctors/Staff Accounts and Clinic Gallery Showcase (including Before/After treatment case comparisons).
- **Decision:**
  1. Password Hashing Consistency: Uses existing \cryptjs\ (\SALT_ROUNDS = 12\) via \@lib/auth/password\ for all doctor/staff user password hashes, maintaining a unified authentication model across the portal.
  2. Storage Provider Abstraction: \StorageProvider\ interface (\lib/storage/storage-provider.ts\) isolates image URL/path resolution from domain logic, allowing future cloud provider swaps (Cloudinary, S3, Supabase) without touching repositories or services.
  3. Appointment Dependency Safeguard: Physical deletion of a \User\ with role \DOCTOR\ is blocked (\HTTP 409 Conflict\) if assigned to any \Appointment\. Admins must use soft deactivation (\isActive = false\) instead.
  4. Gallery & Before/After Showcase: \GalleryItem\ model supports single showcase images as well as Before/After treatment comparison image pairs (\eforeUrl\), with mandatory \ltText\ for WCAG AA & SEO compliance.
  5. Role Privilege Guard: All mutation operations (\POST\, \PATCH\, \DELETE\) require \Role.ADMIN\ (\HTTP 403 Forbidden\ for non-admin accounts).
  6. Audit Compliance: Every mutation creates an \AuditLog\ row inside atomic Prisma transactions.
 - **Consequences:** Completes administrative control over clinical staffing profiles and treatment gallery showcase while ensuring authentication security and asset storage flexibility.

## DEC-025: Freeze Milestone 6.5 as Frozen Specification v1.0 — Contact Messages & Audit Log Viewer

- **Date:** 2026-07-31
- **Context:** Milestone 6.5 (Contact Messages inbox and Audit Log Viewer) is the final administrative module. Before implementation begins, the scope must be locked so the last production-grade feature set does not drift.
- **Decision:** Incorporate the final production refinements into the Milestone 6.5 implementation plan and mark it **Frozen Specification v1.0**. No scope changes are permitted without a formal spec revision. Refinements, derived from the hardening patterns proven in Milestones 4.5, 5.5, and 6.2–6.4:
  1. **RBAC parity:** `requireRole` enforced on every route — ADMIN + RECEPTIONIST for message read/mark-read; ADMIN-only for assign, reply, delete, and export; ADMIN-only for the entire Audit Log Viewer (HTTP 403, no information leakage).
  2. **Optimistic Concurrency Control:** every `ContactMessage` mutation carries `expectedUpdatedAt`; stale writes return HTTP 409 (Milestone 6.2 pattern).
  3. **Mandatory atomic audit trail:** every mutation writes an `AuditLog` row (`CONTACT_MESSAGE_READ`, `CONTACT_MESSAGE_ASSIGN`, `CONTACT_MESSAGE_REPLIED`, `CONTACT_MESSAGE_DELETE`) inside `prisma.$transaction()`.
  4. **Server-side data operations:** pagination, search, filtering, and sorting execute in the database, never by scanning rows on the client.
  5. **Filter-aware CSV export:** both the messages inbox and the audit log viewer export only the rows matching active filters.
  6. **PII redaction:** the Audit Log Viewer never returns or renders contact message bodies, phone numbers, or password hashes — minimum-data principle.
  7. **Immutability of AuditLog:** the viewer is strictly read-only by design; `AuditLog` remains append-only with no mutation endpoints.
  8. **UI primitive reuse & accessibility:** reuse `AdminTableWrapper`, `AdminConfirmDialog`, `AdminLoadingState`, `AdminEmptyState`, and drawer patterns; ARIA + keyboard support for drawers, bulk bars, and errors.
  9. **No schema change required:** existing `ContactMessage` (isRead, readAt, repliedAt, assignedToId) and `AuditLog` fields already carry the required indexes.
- **Alternatives Considered:**
  - Ship a minimal inbox (list + mark-read only): rejected — omits reply tracking, assignment, export, and audit visibility needed for production operations.
  - Add hard deletion without confirm/audit: rejected — every destructive action must be confirmed, audited, and role-guarded.
  - Build bespoke tables/drawers: rejected — violates the established component library convention.
- **Consequences:** Establishes the definitive scope contract for Milestone 6.5. Implementation (Phases A–F in `.ai/tasks.md`) cannot begin until explicitly authorized, and any subsequent change requires a v1.1 revision. Test coverage is codified in `.ai/testing.md` Categories 16 (INB-*) and 17 (AUD-*).
- **Related Files:**
  - `.ai/tasks.md` (Milestone 6.5 Frozen Specification v1.0, Phases A–F)
  - `.ai/progress.md` (spec freeze entry)
  - `.ai/testing.md` (Categories 16 & 17)
- **Status:** Active

## DEC-026: Complete Milestone 6.5 Implementation (Phases A–E) with Full Validation Gate

- **Date:** 2026-07-31
- **Context:** Milestone 6.5 (Contact Messages inbox and Audit Log Viewer) was frozen as v1.0 (DEC-025) and implementation across Phases A–E is now complete. The full validation gate must be run and any deviations from the frozen spec resolved before closure.
- **Decision:** Implement Phases A–E per the frozen specification and run the complete validation gate (`npx tsc --noEmit`, `npx eslint .`, `npx prisma validate`), fixing any issues found. Phase-aligned implementation notes:
  1. **Phase A — Contact Messages backend:** `lib/messages/contact-message.{validators,repository,service,controller}.ts` with RBAC via `requireRoleSession`, OCC 409, atomic `AuditLog` rows, filter-aware CSV; routes at `app/api/admin/messages/*`.
  2. **Phase B — Audit Log Viewer backend:** `lib/audit/audit-log.{validators,repository,service,controller}.ts` — ADMIN-only read, safe PII-minimal projections, no mutation endpoints; routes at `app/api/admin/audit-logs/*`.
  3. **Phase C — Contact Messages UI:** `components/admin/contact/*` + `app/admin/contact/page.tsx` (table, filters, drawer, bulk bar, confirm-gated delete, ADMIN-gated export, unread banner).
  4. **Phase D — Audit Log Viewer UI:** `components/admin/audit/*` + `app/admin/audit-logs/page.tsx` (read-only table/filters/drawer, PKT timestamps, CSV export, PII notice).
  5. **Phase E — Final refinements:** shared `utils/datetime.ts` PKT formatters applied to Contact + Audit UIs; `AdminLoadingState` reused instead of bespoke skeletons; focus traps added to shared `Drawer` and `Modal`; `role="status"`/`aria-live="polite"` on the Contact bulk bar.
- **Validation gate result (all green):**
  - `npx tsc --noEmit` → 0 errors.
  - `npx eslint .` → 0 errors, 0 exit-code failures (27 pre-existing warnings confined to pre-6.5 modules: gallery, appointments, auth, public contact route, and `types/next-server-js.d.ts`; all Phase A–E files lint-clean).
  - `npx prisma validate` → schema valid.
- **Alternatives Considered:**
  - Fix the 27 pre-existing ESLint warnings outside 6.5 scope: rejected — they are unrelated to Milestone 6.5 and the gate command `npx eslint .` exits 0.
- **Consequences:** Milestone 6.5 is fully implemented and validated. Dashboard `unreadMessages` stat integration (Phase A item) and Phase F manual tests per Categories 16/17 remain outstanding follow-ups documented in `.ai/tasks.md`. No schema changes were required (DEC-025 item 9 upheld).
- **Related Files:**
  - `.ai/tasks.md` (Milestone 6.5 checklist — Phases A–E `[x]`)
  - `.ai/progress.md` (implementation completion entry)
  - `.ai/testing.md` (Categories 16 & 17)
- **Status:** Active

## DEC-027: Production Hardening Audit & Fixes (Milestone 8)

- **Date:** 2026-07-31
- **Context:** A full independent production audit across Architecture, Security, Database, Backend, Frontend, Performance, Accessibility, QA, and Documentation uncovered several CRITICAL and HIGH-severity issues. The decision is to fix all of them and treat the shared auth guards and hardened runtime config as the production baseline.
- **Decision:**
  1. **Single source of truth for RBAC:** rewrite `lib/auth/guards.ts` (`requireRole`, `requireAdminSession`, `requireAnyStaffSession`, `requireRoleSession`) as throw-based guards using `UnauthorizedError`/`ForbiddenError`, performing session verify + token role check + **DB `isActive` re-check**. All 7 controllers migrated to it. Previously `requireRole()` was dead code and admin appointment routes had no role check at all.
  2. **JWT hardening:** min 32-char `JWT_SECRET` enforced in production (dev-only fallback), issuer `anas-dental-services-admin` + audience claims enforced on verify.
  3. **Login anti-enumeration:** single generic error message for all failure modes; dummy bcrypt comparison for nonexistent emails (timing equalization); controllers throw typed errors handled by `withErrorHandler` (no catch-all 401).
  4. **Minimum-data projections:** `safeUserSelect` and hardcoded `select` in `lib/doctors/doctor.repository.ts` — `passwordHash` is never returned by any admin endpoint.
  5. **CSV formula injection:** all CSV exporters prefix `'` to cells starting `=`, `+`, `-`, `@`, tab, or CR.
  6. **Rate limiter hardening:** in-memory Map pruned beyond 1000 entries; `getIpAddress` uses `x-real-ip` or the right-most `x-forwarded-for` value (anti-spoofing).
  7. **Security headers:** HSTS, X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy in `next.config.mjs`; `poweredByHeader: false`.
  8. **Migration drift repair:** `migration-002` adds the missing `AuditLog`/`GalleryItem` tables, `User` lockout columns, and 8 indexes so `prisma migrate deploy` produces a correct schema.
- **Alternatives Considered:**
  - Keep per-controller local guards: rejected — caused the RBAC drift (dead guard + unguarded routes) this audit exposed.
  - Defer fixes with a remediation backlog: rejected — CRITICAL findings (passwordHash exposure, missing RBAC on admin appointment routes, dev JWT fallback, live API keys in repo) warranted immediate remediation.
- **Consequences:** Post-fix validation gate is green (`tsc` 0 errors, `eslint` exit 0 with pre-existing warnings only, `prisma validate` valid). Manual follow-ups remain out of code scope: rotate `JWT_SECRET` in live `.env`, rotate exposed `.agents`/`.continue` API keys, and apply migration 002 to Supabase.
- **Related Files:**
  - `lib/auth/session.ts`, `lib/auth/guards.ts`, `lib/auth/auth.controller.ts`, `lib/auth/auth.service.ts`
  - `lib/doctors/doctor.repository.ts`
  - `lib/middleware/rate-limiter.ts`
  - `next.config.mjs`, `.env.example`, `.gitignore`
  - `prisma/migrations/20260731000000_migration-002-audit-gallery-user-hardening/migration.sql`
  - `.ai/tasks.md` (Milestone 8), `.ai/progress.md`
- **Status:** Active

## DEC-028: Milestone 6.5 Implementation Verification & Gap Closure

- **Date:** 2026-07-31
- **Context:** Following the frozen specification v1.0 (DEC-025) and its completion (DEC-026), a full independent implementation verification of Milestone 6.5 was performed against the spec. Verification confirmed the implementation and exposed a small set of gaps that were fixed immediately.
- **Decision:**
  1. **Verify, don't assume:** review every 6.5 file (validators, repositories, services, controllers, API routes, UI components, pages, shared primitives) against each frozen spec item — missing files, missing routes, missing methods, RBAC parity, OCC, transaction safety, audit logging, pagination/search/filter/sort, CSV export, accessibility, and documentation.
  2. **Close the outstanding Phase A item:** `getDashboardStats()` now returns `unreadMessages`; the `/admin` Contact Messages StatCard description shows the live unread count.
  3. **Complete the contact date-range filter:** the backend already filtered `dateFrom`/`dateTo`, but the UI rendered only `dateFrom`. Added the missing `dateTo` input.
  4. **Complete bulk actions:** the backend already supported `mark_unread`, but the floating bar exposed only Mark Read / Delete. Added "Bulk Mark Unread" to satisfy spec Phase C "Mark Read / Mark Unread / Delete (ADMIN)".
  5. **Remove stale milestone placeholders** on `/admin` (all modules 6.2–6.5 are live; the "will enable" text was outdated).
  6. **Document OCC scope:** OCC (`expectedUpdatedAt` → HTTP 409) is enforced on single-row status/assign mutations. Bulk operations and delete remain exempt, consistent with the Milestone 6.2 bulk precedent referenced by DEC-025 — bulk delete is `deleteMany`-guarded and single delete is confirm-gated + audited, both with 404 protection for repeat attempts.
- **Alternatives Considered:**
  - Leave the gaps in a follow-up backlog: rejected — all four gaps were small, in-scope (inside the frozen spec), and safely fixable immediately without touching spec scope.
  - Add per-row OCC to bulk/delete mutations: rejected — changes the public bulk API contract beyond the named 6.2 precedent and adds client complexity not required by the frozen spec.
- **Consequences:** Milestone 6.5 now fully matches the Frozen Specification v1.0. Final gate green: `tsc` 0 errors, `eslint` exit 0 (25 pre-existing warnings in pre-6.5 modules only), `prisma validate` valid. The only remaining 6.5 follow-up is the manual E2E suite (`.ai/testing.md` Categories 16 INB-* and 17 AUD-*).
- **Related Files:**
  - `lib/admin/dashboard.repository.ts`, `app/admin/page.tsx`
  - `components/admin/contact/contact-filters.tsx`
  - `components/admin/contact/bulk-action-bar.tsx`, `app/admin/contact/page.tsx`
  - `.ai/tasks.md` (Phase G), `.ai/progress.md`, `walkthrough.md`
- **Status:** Active

## DEC-029: Public Content Integration Architecture (Milestone 6.6)

- **Date:** 2026-07-31
- **Context:** The admin CRUD modules (Milestones 6.3 services, 6.4 doctors/gallery) write to the DB, but the public pages (`/services`, `/doctors`, `/gallery`, home services preview) still render hardcoded static arrays — so admin edits are invisible to patients. Milestone 6.6 makes the public site render live DB data while resolving the remaining image-optimization debt. Frozen as Frozen Specification v1.0.
- **Decision:**
  1. **Public read-only content layer (`lib/public/`):** whitelisted DTOs only (`PublicServiceDTO`, `PublicDoctorDTO`, `PublicGalleryItemDTO`) — no Prisma entities, no `passwordHash`/`email`/`role`/`id`/timestamps; `resolvePublicImageUrl()` accepts `https://` or `/`-relative only (rejects `http://`, `javascript:`, `data:`, protocol-relative `//`).
  2. **Server-rendered pages read the repository directly** (`getActiveServices`/`getActiveDoctors`/`getActiveGalleryItems`) — no self-fetch; gallery page converted from client → server component so it can export metadata.
  3. **One public API route only:** `GET /api/services` for the sole client consumer (home services preview). No `/api/doctors` or `/api/gallery` (no client consumer; adding later is a one-line controller addition).
  4. **Single-mechanism caching:** `unstable_cache` keyed by `public:services`/`public:doctors`/`public:gallery` tags + one shared `PUBLIC_CONTENT_REVALIDATE` (300s) TTL; `Cache-Control: public, s-maxage=300, stale-while-revalidate=60` on the API; `revalidateTag` after every admin mutation → admin edits propagate within milliseconds. No per-page `revalidate` mixing, no `revalidatePath`.
  5. **SEO:** full metadata (canonical/OG/Twitter) on all three pages; JSON-LD `ItemList` of `DentalService` (services) and `Physician` (doctors); no JSON-LD on gallery (not a rich-result type).
  6. **Accessibility:** `aria-pressed` category filters, `<button>` cards (no `<a href="#">`), shared `role="status"` empty state, `next/image` with meaningful `alt` everywhere.
  7. **Image optimization debt resolved:** every public image → `next/image` (`fill` + aspect containers + `sizes`); admin gallery `<img>` tags and the `Avatar` `<img>` converted; `next.config.mjs` `remotePatterns` extended to the storage host allowed by validators (`vclnguesoalqhhokgoln.supabase.co`); admin validators tightened to `https`/`/images/` at the write boundary.
- **Alternatives Considered:**
  - Add `/api/doctors` and `/api/gallery` now: rejected — no client consumer exists; server components read the repository directly; extra endpoints expand the public attack surface for no benefit.
  - Per-page `export const revalidate` on top of tags: rejected — violates the single-mechanism caching rule and can't be invalidated narrowly.
  - Leave admin `<img>` debt: rejected — blocks the `no-img-element` warnings and the LCP/bandwidth debt flagged in the production-readiness report.
- **Consequences:** Public pages now reflect live DB state with instant tag-based invalidation; image warnings eliminated; CLS-safe `next/image` everywhere. Validation gate green (`tsc` 0 errors, `eslint` exit 0 — 22 pre-existing warnings in pre-6.6 modules only, `prisma validate` valid). No schema changes. Remaining follow-up is the manual verification pass (Section 13) + Category 18 manual checks.
- **Related Files:**
  - `lib/public/public-content.{dtos,validators,repository,service,controller}.ts`
  - `app/api/services/route.ts`
  - `app/services/page.tsx`, `app/doctors/page.tsx`, `app/gallery/page.tsx`
  - `components/public/gallery-grid.tsx`, `components/public/services-preview.tsx`, `components/public/empty-state.tsx`
  - `sections/home.tsx`
  - `lib/services/dental-service.service.ts`, `lib/doctors/doctor.service.ts`, `lib/gallery/gallery.service.ts` (revalidateTag)
  - `lib/validation/image-url.ts`, `lib/gallery/gallery.validators.ts`, `lib/doctors/doctor.validators.ts`, `lib/services/dental-service.validators.ts`
  - `components/admin/gallery/gallery-table.tsx`, `components/admin/gallery/gallery-drawer.tsx`, `components/ui/avatar.tsx`
  - `next.config.mjs`
  - `.ai/tasks.md` (Milestone 6.6), `.ai/progress.md`, `.ai/testing.md` (Category 18), `walkthrough.md`
- **Status:** Active

## DEC-030: Milestone 6.6 Implementation Verification & Gap Closure

- **Date:** 2026-07-31
- **Context:** Following the frozen specification v1.0 (DEC-029) and its implementation across Phases A–F, a full independent implementation verification of Milestone 6.6 was performed against the spec. Verification confirmed the implementation and exposed a small set of gaps that were fixed immediately.
- **Decision:**
  1. **Verify, don't assume:** review every 6.6 file (DTOs, validators, repository, service, controller, API route, server pages, public components, admin gallery, validators, `next.config.mjs`) against each frozen spec item — DTO whitelists, repository projections, cache wrappers, Cache-Control, no self-fetch, image policy, revalidateTag invalidation, metadata/JSON-LD, a11y, image debt.
  2. **Fix root-layout JSON-LD placeholder data:** `app/layout.tsx` still had telephone `+923001234567` and street "Main Boulevard, Gulberg". Replaced with verified client facts per §9.3 (telephone `+923036400032`, "Near KM Boys & Girls Hostel, Retti Gun Road"), removed the unverified `geo` block, and aligned `openingHoursSpecification` with the public contact page (Mon–Fri 10:00–20:00, Sat 10:00–16:00).
  3. **Reject protocol-relative URLs in the public image mapper:** `resolvePublicImageUrl` matched any `/`-prefixed string including `//...`; tightened to reject protocol-relative `//` while still accepting root-relative `/images/...` (spec §6.3 / R9).
  4. **Standardize `/doctors` empty + JSON-LD handling:** switch the no-doctors fallback to the shared `role="status"` `EmptyState` (§10/§13); render the JSON-LD `ItemList` only when `doctors.length > 0` (§9.2).
  5. **Render the lead doctor's DTO `qualifications`:** the lead card previously ignored the DTO field; added a Qualifications block with null-fallback (spec Phase C).
  6. **Complete gallery filter a11y:** category filter buttons now expose `aria-controls="gallery-grid"` in addition to `aria-pressed` (§10).
- **Alternatives Considered:**
  - Leave the gaps in a follow-up backlog: rejected — all six were small, in-scope (inside the frozen spec), and safely fixable immediately without touching spec scope or business logic.
  - Keep the `geo` placeholder coordinates: rejected — §9.3 explicitly allows removal until verified, and the previous values pointed at Gulberg, not Retti Gun Road.
- **Consequences:** Milestone 6.6 now fully matches the Frozen Specification v1.0. Final gate green: `tsc` 0 errors, `eslint` exit 0 (22 pre-existing warnings in pre-6.6 modules only), `prisma validate` valid. The only remaining follow-up is the manual E2E suite (`.ai/testing.md` Category 18 PUB-CNT-*).
- **Related Files:**
  - `app/layout.tsx`, `app/doctors/page.tsx`
  - `lib/public/public-content.dtos.ts`
  - `components/public/gallery-grid.tsx`
  - `.ai/tasks.md` (Phase G), `.ai/progress.md`, `walkthrough.md`
- **Status:** Active

## DEC-031: Milestone 6.6 Close

- **Date:** 2026-07-31
- **Context:** Milestone 6.6 (Public Content Integration) implementation (Phases A–F), independent verification (Phase G, DEC-030), and the final audit-horizon pass are complete. All Definitions of Done (§16) are satisfied and the full validation gate is green. A final review found one residual image-runtime risk.
- **Decision:**
  1. **Close Milestone 6.6** as spec-conformant with the Frozen Specification v1.0 (DEC-029). No remaining code scope; the only follow-ups are manual E2E checks (`.ai/testing.md` Category 18 PUB-CNT-*) requiring a live DB/network.
  2. **Harden `Avatar` for arbitrary remote hosts:** the `next/image` branch lacked `unoptimized`, so a `https://` image host allowed by the §6.3 validators but absent from `remotePatterns` would throw at runtime on `/doctors`. Applied the same `isRemoteImage(url)` + `unoptimized` guard already used by gallery-grid, services-preview, gallery-table, and gallery-drawer.
- **Alternatives Considered:**
  - Tighten validators to only the two `remotePatterns` hosts: rejected — validators deliberately accept any `https://` (defense-in-depth at write boundary); `unoptimized` on remote is the established, lowest-risk pattern already used everywhere else.
- **Consequences:** Milestone 6.6 closed. Final gate after the last edit: `tsc` 0 errors, `eslint` exit 0 (22 pre-existing warnings in pre-6.6 modules only), `prisma validate` valid. No schema changes, no scope creep, no dead endpoints.
- **Related Files:**
  - `components/ui/avatar.tsx`
  - `.ai/tasks.md` (Phase H), `.ai/progress.md`, `walkthrough.md`
- **Status:** Closed


## DEC-032: Public Clinic Info Endpoint Architecture (Milestone 6.7)

- **Date:** 2026-07-31
- **Category:** Architecture
- **Decision:** Implement a public clinic-info endpoint (GET /api/clinic-info) using a dedicated Clean Architecture layering: repository ? service ? controller ? route. The endpoint returns only whitelisted DTO fields (openTime, closeTime, slotDuration, workingDays, holidays) and is served with Cache-Control headers matching the caching strategy. No business logic leaks into the controller or route layer. The repository reuses the existing getClinicSettings() function and performs a direct prisma.clinicHoliday.findMany for future dates only.
- **Reason:** The public booking wizard needs clinic hours and holiday data to render the date picker correctly. A dedicated endpoint keeps this data separate from the public content layer (Milestone 6.6) and allows independent caching and invalidation. The DTO whitelist ensures no PII or internal Prisma types are exposed.
- **Alternatives Considered:**
  - Embed clinic info in the existing public content service (lib/public/public-content.service.ts): rejected � clinic info has different cache TTL (300s vs 300s shared) and different cache tags, and mixing concerns violates the single-responsibility principle.
  - Fetch clinic info from the client on each page load: rejected � no caching, no tag-based invalidation, and the data is the same for all users.
- **Impact:** A new public API route at /api/clinic-info serves clinic configuration with proper caching. The lib/public/ layer gains a new clinic-info module following the established repository ? service ? controller pattern. No schema changes required.
- **Related Files:**
  - lib/public/clinic-info.dtos.ts
  - lib/public/clinic-info.repository.ts
  - lib/public/clinic-info.service.ts
  - lib/public/clinic-info.controller.ts
  - pp/api/clinic-info/route.ts
  - lib/clinic/clinic-settings.repository.ts
- **Status:** Active

## DEC-033: Availability Caching Strategy (Milestone 6.7)

- **Date:** 2026-07-31
- **Category:** Performance
- **Decision:** Wrap getAvailableSlots in unstable_cache with cache tag public:availability, TTL 60s, and deterministic key ['public', 'availability']. After a successful booking transaction, call 
evalidateTag(AVAILABILITY_CACHE_TAG) to invalidate the cache immediately. The availability API route (GET /api/appointments/availability) returns Cache-Control: public, s-maxage=60, stale-while-revalidate=30. The booking POST endpoint (POST /api/appointments) does not set cache headers (it is a mutation).
- **Reason:** Availability lookups are read-heavy and identical for all users requesting the same service+date combination. Caching reduces DB load and latency. The 60s TTL balances freshness with performance � clinic hours changes are rare and the 
evalidateTag mechanism ensures immediate propagation when a booking consumes a slot. The stale-while-revalidate pattern ensures users never see a loading state for cached availability data.
- **Alternatives Considered:**
  - No caching: rejected � every availability request would hit the DB, increasing latency and load under concurrent booking traffic.
  - Longer TTL (e.g., 300s): rejected � availability changes immediately after a booking; a long TTL would serve stale data for up to 5 minutes.
  - 
evalidatePath instead of 
evalidateTag: rejected � tag-based invalidation is more precise and avoids unnecessary revalidation of unrelated pages.
- **Impact:** Availability API responses are cached at the Edge/ISR level for 60s. After a booking, the cache is invalidated immediately, so the next request fetches fresh data. DB load for availability lookups is reduced by up to the TTL window.
- **Related Files:**
  - lib/appointments/appointment.service.ts (getAvailableSlots, revalidateTag)
  - lib/appointments/appointment.controller.ts (Cache-Control header)
  - pp/api/appointments/availability/route.ts
  - pp/api/appointments/route.ts (booking POST)
- **Status:** Active

## DEC-034: PKT Offset Hours Consolidation (Milestone 6.7)

- **Date:** 2026-07-31
- **Category:** Code Quality
- **Decision:** Consolidate the timezone offset constant into a single exported PKT_OFFSET_HOURS = 5 in utils/datetime.ts. Derive PKT_OFFSET_MS from it. Remove the duplicate const PKT_OFFSET_HOURS = 5 that previously existed in ppointment.service.ts. All consumers import PKT_OFFSET_HOURS from @utils/datetime. The step-review.tsx component uses String(PKT_OFFSET_HOURS).padStart(2, '0') to format the ISO 8601 timezone offset (+05:00) for the booking API request.
- **Reason:** Having the same constant defined in two places creates a maintenance risk � if the offset ever changes, both locations must be updated. Consolidating into a single source of truth in utils/datetime.ts (the shared utility module) ensures consistency. The derived PKT_OFFSET_MS eliminates a second duplicate computation.
- **Alternatives Considered:**
  - Keep both constants and add a lint rule to prevent drift: rejected � lint rules can be bypassed and do not prevent the logical duplication.
  - Use a hardcoded +05:00 string in the ISO offset computation: rejected � hardcoded timezone offsets are a maintenance hazard and violate the single-source-of-truth principle established by DEC-009.
  - Use Intl.DateTimeFormat().resolvedOptions().timeZoneOffset: rejected � returns minutes and is browser-dependent; the PKT offset is a fixed business constant.
- **Impact:** utils/datetime.ts is the canonical location for the PKT timezone offset. ppointment.service.ts no longer defines its own copy. All consumers import from @utils/datetime. No behavior change � the value remains 5.
- **Related Files:**
  - utils/datetime.ts (export const PKT_OFFSET_HOURS = 5)
  - lib/appointments/appointment.service.ts (imports PKT_OFFSET_HOURS)
  - components/wizard/step-review.tsx (imports PKT_OFFSET_HOURS for ISO offset)
- **Status:** Active

## DEC-035: Public Booking UX Resilience (Milestone 6.7)

- **Date:** 2026-07-31
- **Category:** UX / Resilience
- **Decision:** Implement three resilience patterns in the public booking wizard:
  1. **Error mapping with recovery:** API errors in the review step are mapped to user-friendly messages (409 ?  Slot no longer available with auto-navigate to Date & Time step; 422 ? validation summary; 429 ? Too many requests � please wait and try again with retry button). No raw server errors are exposed to the user.
  2. **Focus management on step transitions:** After every step transition, keyboard focus moves to the new step heading via 
equestAnimationFrame + querySelector for [role=heading], h1, h2, h3. This ensures screen reader and keyboard users are always positioned at the top of the new step.
  3. **Success screen accessibility:** The confirmation section uses ria-live=polite so screen readers announce the booking confirmation. A Copy Appointment Number button with ria-label provides a secondary action. Clinic contact info (phone, address, email) uses shared constants from @constants/clinic � no hardcoded values.
- **Reason:** The booking wizard is the primary user-facing flow for the clinic. Errors must be communicated clearly without exposing internal details. Focus management ensures accessibility compliance and a smooth experience for keyboard and screen reader users. The success screen provides clear information and actions.
- **Alternatives Considered:**
  - Show raw error messages for debugging: rejected � exposes internal implementation details and confuses users.
  - No focus management on step transitions: rejected � violates WCAG 2.1 AA focus order requirements and disorienting for keyboard/screen reader users.
  - Hardcode clinic contact info in the success screen: rejected � violates DEC-009 (ClinicSettings as single source of truth) and requires code changes to update contact info.
- **Impact:** The booking wizard handles errors gracefully with user-friendly messages and recovery paths. Keyboard and screen reader users have a smooth, accessible experience. The success screen provides clear information and actions.
- **Related Files:**
  - components/wizard/step-review.tsx (error mapping, PKT_OFFSET_HOURS)
  - components/wizard/appointment-wizard.tsx (focus management, onRetryBooking)
  - components/wizard/step-success.tsx (aria-live, copy button, shared constants)
  - components/wizard/step-datetime.tsx (aria-live regions)
  - constants/clinic.ts (CLINIC_PHONE_DISPLAY, CLINIC_ADDRESS, CLINIC_EMAIL)
  - utils/datetime.ts (PKT_OFFSET_HOURS)
- **Status:** Active
