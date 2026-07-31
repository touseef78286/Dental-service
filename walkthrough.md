# Walkthrough — Contact Messages Inbox & Security Audit Logs

Milestone 6.5 adds two final administrative screens: the Contact Messages Inbox (`/admin/contact`) and the Security Audit Logs viewer (`/admin/audit-logs`). Both are implemented per the Milestone 6.5 Frozen Specification v1.0 (DEC-025), validated green (DEC-026), and independently verified against the spec with gaps closed (DEC-028).

## Contact Messages Inbox — `/admin/contact`

**Purpose:** Review and respond to patient contact-form submissions with reply tracking and staff assignment.

### Features

- **Data table** — rows show sender, subject/message preview, read/replied state, assigned staff, and created-at (rendered in PKT). Click a row to open the detail drawer.
- **Unread banner** — a top banner shows the live unread count from the server (`unreadCount`). The `/admin` dashboard Contact Messages StatCard also shows the live unread count.
- **Filters** — search text, read status (All/Read/Unread), assignee (active staff dropdown), and a date range (`dateFrom` → `dateTo`). Filtering is server-side; changing filters resets to page 1.
- **Sorting** — click column headers to toggle sender name / received-at sorting (asc/desc).
- **Pagination** — server-side, 10 rows per page with Previous/Next controls and a count summary.
- **Detail drawer** — full message body, sender contact, read/replied timestamps (PKT), and actions:
  - Mark as read / unread (ADMIN + RECEPTIONIST).
  - Mark as replied.
  - Assign to / unassign from active staff (ADMIN only).
  - Delete (ADMIN only, confirm-gated).
- **Bulk actions** — a floating bar appears when rows are selected: Mark Read, Mark Unread, and (ADMIN) Delete. The bar announces state via `role="status"` / `aria-live="polite"`.
- **CSV export** — ADMIN-only "Export CSV" button downloads only the rows matching active filters.

### Data source

- Messages arrive via the public **Contact Us** form (`/contact`), which posts to `/api/contact` (rate-limited to 3/hr/IP). The form validates against the shared `PublicContactSchema` client- and server-side; optional phone numbers are normalized to canonical `03XX-XXXXXXX` form (DEC-010).

### Timezone-aware filtering

- `dateFrom`/`dateTo` filters are interpreted as **PKT calendar days** and converted to inclusive UTC bounds on the server, so records created during PKT hours 00:00–04:59 are correctly included in the selected day.

### Roles

| Action                          | ADMIN | RECEPTIONIST | DOCTOR |
| ------------------------------- | :---: | :----------: | :----: |
| View list / details, mark read  |  ✅   |      ✅      |  ❌    |
| Mark replied, assign, delete    |  ✅   |      ❌      |  ❌    |
| Export CSV                      |  ✅   |      ❌      |  ❌    |

### Concurrency & Audit

- Single-row status/assign mutations send `expectedUpdatedAt`; a stale update returns **HTTP 409 Conflict** (Optimistic Concurrency Control). The drawer surfaces the conflict with a "Reload message" action so staff can pick up the fresh version.
- Bulk operations and single delete are exempt from OCC (consistent with the Milestone 6.2 bulk precedent); deletes are confirm-gated, `deleteMany`/`delete`-guarded (repeat attempts → 404), and audited.
- Every mutation writes an `AuditLog` row inside `prisma.$transaction()`:
  `CONTACT_MESSAGE_READ`, `CONTACT_MESSAGE_ASSIGN`, `CONTACT_MESSAGE_REPLIED`, `CONTACT_MESSAGE_DELETE`.

## Security Audit Logs — `/admin/audit-logs`

**Purpose:** Read-only review of security events, authentication attempts, and audit metadata.

### Features

- **Data table** — rows show action badge, actor email, IP, user agent, and timestamp (PKT). Click a row to open the detail drawer.
- **Read-only notice** — a banner states logs are append-only and PII redaction is active.
- **Filters** — search text, action (grouped dropdown: auth, appointment, doctor, gallery, service, clinic settings, contact message, audit), actor email, and date range. Server-side.
- **Sorting** — click column headers to sort by timestamp/action/actor.
- **Pagination** — server-side, 10 rows per page.
- **Detail drawer** — full event record including user agent; no edit or delete affordances.
- **CSV export** — ADMIN-only "Export CSV" downloads only rows matching active filters (up to a 5000-row cap).

### Roles

- **ADMIN only.** RECEPTIONIST or DOCTOR receives **HTTP 403** and the UI shows a "Forbidden" notice.

### Privacy

- PII redaction is enforced: no contact message bodies, phone numbers, or password hashes are ever returned or rendered. The actor email is retained as the reference for who performed the action.
- `AuditLog` is append-only by design — there are no mutation endpoints.

## Validation Gate (green)

- `npx tsc --noEmit` → 0 errors
- `npx eslint .` → 0 errors, exit 0 (pre-existing warnings only, unrelated to 6.5)
- `npx prisma validate` → schema valid
- No schema changes were required for Milestone 6.5.
- Re-verified green after the independent production audit fixes (see `.ai/reports/milestone-6.5-production-audit-2026-07-31.md`).

---

# Walkthrough — Public Content Integration (Milestone 6.6)

Milestone 6.6 replaces the hardcoded static arrays on the public site with **live data from the database**. `/services`, `/doctors`, `/gallery`, and the home services preview now reflect admin edits made in Milestones 6.3 (services) and 6.4 (doctors, gallery). No schema changes (DEC-029).

## Live public pages

- **`/services`** — server component calling `getActiveServices()`; renders only `isActive` services in `displayOrder`. Full metadata (canonical `/services`, OpenGraph, Twitter) plus JSON-LD `ItemList` of `DentalService`. Empty state shows "Services will be listed here soon." with `role="status"`.
- **`/doctors`** — server component calling `getActiveDoctors()`; lead doctor hero + team list from DTOs (live image, specialty, bio, years of experience) with null-fallbacks. "More team profiles coming soon" placeholder retained only when exactly one doctor exists. Metadata + JSON-LD `ItemList` of `Physician`. Never leaks `passwordHash`/`email`/`role`.
- **`/gallery`** — converted from a client component to a **server component** (so it can export metadata) calling `getActiveGalleryItems()` and rendering `<GalleryGrid initialItems={...} />`. The grid filters the already-loaded array client-side (no second fetch). No JSON-LD (gallery is not a rich-result type).
- **Home services preview** — the hardcoded services map in `sections/home.tsx` was replaced with `<ServicesPreview onLearnMore={() => smoothScroll('contact')} />`, a client component that fetches `GET /api/services` on mount (skeleton → content → error with retry → empty state).

## Public content layer (`lib/public/`)

- **DTOs only** — `PublicServiceDTO`, `PublicDoctorDTO`, `PublicGalleryItemDTO` whitelists; no Prisma entities, no ids, secrets, or timestamps serialized.
- **Image URL policy** — `resolvePublicImageUrl()` accepts `https://` or `/`-relative paths only; rejects `http://`, `javascript:`, `data:`, and protocol-relative `//` (blocks `DefaultUrlStorageProvider` passthrough abuse). Invalid → `null` (services/doctors) or filtered out (gallery).
- **Repository** — `listActiveServices()`, `listActiveDoctors()`, `listActiveGalleryItems()` with whitelisted selects, `isActive` filters, deterministic ordering. Doctor query never includes `passwordHash`/`email`/`role`.
- **Service** — DTO mapping (slug derivation with collision suffix for doctors/gallery, `price`→`Number`) wrapped in `unstable_cache` (`getActiveServices` / `getActiveDoctors` / `getActiveGalleryItems`).
- **Controller** — `GET /api/services` only; public read, no auth, no rate limit.

## Caching (single mechanism)

- One TTL constant (`PUBLIC_CONTENT_REVALIDATE = 300`) shared by `unstable_cache` and the API route; one invalidation primitive (`revalidateTag`).
- Cache tags: `public:services`, `public:doctors`, `public:gallery`.
- `GET /api/services` returns `Cache-Control: public, s-maxage=300, stale-while-revalidate=60`.
- Every admin mutation (create, update, reorder, bulk-active, delete) in `dental-service.service.ts`, `doctor.service.ts`, and `gallery.service.ts` calls `revalidateTag(...)` after success → admin edits propagate within milliseconds.

## Image optimization debt resolved (Phase E)

- Every public image uses `next/image` (`fill` inside fixed aspect containers + `sizes`) — no CLS.
- Admin gallery `gallery-table.tsx` (thumbnail) and `gallery-drawer.tsx` (before/after previews) converted from `<img>` to `next/image` (`unoptimized` for remote hosts).
- `components/ui/avatar.tsx` converted from raw `<img>` to `next/image`; eslint-disable header removed.
- `next.config.mjs` `images.remotePatterns` extended with the Supabase Storage host (`vclnguesoalqhhokgoln.supabase.co`) alongside `images.unsplash.com` — no wildcard entries.
- All `@next/next/no-img-element` warnings eliminated.

## Write-boundary image URL validation

- Shared `lib/validation/image-url.ts` (`imageUrlSchema` / `optionalImageUrlSchema`) enforces `https://` or `/images/` prefixes (Section 6.3).
- Applied to `imageUrl`/`beforeUrl` in `gallery.validators.ts`, `image` in `doctor.validators.ts` and `dental-service.validators.ts` — defense-in-depth so invalid URLs are rejected at the admin write boundary, not just nulled on read.

## Accessibility (WCAG 2.1 AA)

- Gallery category filter buttons have `aria-pressed`; cards are `<button>` elements (no dead `<a href="#">`).
- Shared `components/public/empty-state.tsx` renders `role="status"`.
- Every public image has meaningful `alt` (gallery → DB `altText`; doctors → doctor name).
- Before/After pairs are separate `figure`/`figcaption` so screen readers announce both.

## Roles & access

- All public pages and `GET /api/services` are public — no auth required (public read endpoints are not rate-limited per DEC-017).

## Validation Gate (green)

- `npx tsc --noEmit` → 0 errors
- `npx eslint .` → exit 0, 0 errors (22 pre-existing `no-explicit-any` warnings in pre-6.6 modules only; all `no-img-element` warnings eliminated)
- `npx prisma validate` → schema valid
- No schema changes were required for Milestone 6.6.

**Remaining follow-up (manual):** manual checks per `.ai/testing.md` Category 18 (PUB-CNT-*), e.g. live admin-create → public-page reflection within the revalidation window.

## Implementation Verification (Milestone 6.6, Phase G — 2026-07-31)

An independent verification pass against the Frozen Specification v1.0 (DEC-029) confirmed the implementation and closed a small set of gaps (see DEC-030):

- **Root-layout JSON-LD** now carries the verified client facts per §9.3: telephone `+923036400032`, address "Near KM Boys & Girls Hostel, Retti Gun Road, Lahore" (the unverified `geo` placeholder was removed); opening hours match the public contact page (Mon–Fri 10:00–20:00, Sat 10:00–16:00).
- **`resolvePublicImageUrl`** now rejects protocol-relative `//` URLs (previously matched the `/`-relative branch), closing the R9 passthrough edge case while still accepting root-relative `/images/...`.
- **`/doctors`** empty state uses the shared `role="status"` `EmptyState`; JSON-LD renders only when `doctors.length > 0`; the lead card now renders the DTO `qualifications` field with a null-fallback.
- **Gallery** category filter buttons expose `aria-controls="gallery-grid"` alongside `aria-pressed`.
- Gate re-run green after the fixes: `tsc` 0 errors, `eslint` exit 0 (22 pre-existing warnings), `prisma validate` valid.

## Milestone Close (2026-07-31, DEC-031)

Milestone 6.6 is **closed** — spec-conformant with the Frozen Specification v1.0 (DEC-029). The final audit-horizon pass confirmed the root-layout JSON-LD, `/doctors` empty/JSON-LD/qualifications handling, gallery `aria-controls`, and `resolvePublicImageUrl` protocol-relative `//` rejection were all in place. One residual image-runtime risk was closed: `Avatar` now applies `unoptimized` to remote images (via `isRemoteImage`), matching the pattern used across gallery-grid, services-preview, gallery-table, and gallery-drawer, so any `https://` host the §6.3 validators allow but that is not in `remotePatterns` cannot throw at runtime.

- Final gate: `npx tsc --noEmit` → 0 errors · `npx eslint .` → exit 0 (22 pre-existing `no-explicit-any` warnings in pre-6.6 modules only) · `npx prisma validate` → schema valid.
- No schema changes, no scope creep, no dead endpoints (Definitions of Done §16).
- **Remaining follow-ups (manual, out of code scope):** `.ai/testing.md` Category 18 PUB-CNT-* E2E suite — requires a live DB/network (admin create → public reflection, curl header checks, Lighthouse).
# Walkthrough — Public Booking Experience (Milestone 6.7)

Milestone 6.7 completes the public booking experience by adding a cached clinic-info endpoint, timezone-safe slot display, booking recovery from slot-unavailable errors, and an accessible success screen with copy-to-clipboard. All changes follow the Clean Architecture layering established in Milestones 1 and 6.6 (DEC-007, DEC-029).

## Public Booking Flow

The booking wizard (`/book`) is a multi-step client component form managed by React state, synced to `sessionStorage` to prevent data loss on accidental reload. The flow is:

1. **Step 1 — Service Selection:** User selects a dental service from cards rendered from `GET /api/services`. The selected service slug is persisted in `sessionStorage`.
2. **Step 2 — Date & Time:** User picks a date and available time slot. Slots are fetched from `GET /api/appointments/availability` with `unstable_cache` (TTL 60s, tag `public:availability`). The date picker uses a custom month grid calendar. Past dates, closed days (Sunday), and clinic holidays are disabled.
3. **Step 3 — Patient Info:** User enters name, email, phone, and optional notes. Zod validation runs client- and server-side. Phone numbers are normalized to canonical `03XX-XXXXXXX` form (DEC-010).
4. **Step 4 — Review:** Confirmation summary with editable fields. On submit, `POST /api/appointments` is called.
5. **Step 5 — Success:** Confirmation screen with appointment number, date, time, service details, clinic contact info, and a "Copy Appointment Number" button.

## Clinic Info Endpoint

`GET /api/clinic-info` returns the clinic configuration needed by the booking wizard:

- **Endpoint:** `GET /api/clinic-info`
- **Response shape:** `{ success: true, data: { openTime, closeTime, slotDuration, workingDays, holidays } }`
- **Cache:** `unstable_cache` with tag `public:clinic-info`, TTL 300s. `Cache-Control: public, s-maxage=300, stale-while-revalidate=60`.
- **DTO:** `PublicClinicInfoDTO` whitelists only the five fields above. No Prisma types, no PII, no timestamps.
- **Holidays:** Future dates only (90-day lookahead), returned as `YYYY-MM-DD` strings.
- **Layering:** Route → Controller → Service → Repository → DB, matching the existing project pattern.

## Availability Cache

Availability lookups are cached to reduce DB load and latency:

- **Cache key:** `['public', 'availability']`
- **Cache tag:** `public:availability`
- **TTL:** 60 seconds
- **Cache-Control:** `public, s-maxage=60, stale-while-revalidate=30` on `GET /api/appointments/availability`
- **Invalidation:** `revalidateTag(AVAILABILITY_CACHE_TAG)` is called after a successful booking transaction in `appointment.service.ts`. This ensures the next availability request fetches fresh data immediately after a slot is consumed.

## Booking Recovery

The review step maps API errors to user-friendly messages with recovery paths:

- **409 Conflict (slot unavailable):** Displays "This slot is no longer available. Please choose another time." and auto-navigates back to the Date & Time step via `onRetryBooking`.
- **422 Unprocessable (validation error):** Displays inline validation messages. No raw server errors.
- **429 Too Many Requests:** Displays "Too many requests. Please wait a moment and try again." with a working retry button.
- **Network failure:** Displays "Network failure" with a retry button.
- **No raw server errors** are exposed to the user — all errors are handled by `withErrorHandler` at the route level and mapped in the review step.

## Success Screen Improvements

The success screen (`step-success.tsx`) provides clear next steps and easy access to clinic contact info:

- **Appointment number** displayed prominently with a "Copy Appointment Number" button using the clipboard API. Button text changes to "Copied" temporarily. `aria-label` describes the action.
- **Clinic contact info** (phone, address, email) uses shared constants from `@constants/clinic` (`CLINIC_PHONE_DISPLAY`, `CLINIC_ADDRESS`, `CLINIC_EMAIL`) — no hardcoded values.
- **`aria-live="polite"`** on the confirmation section so screen readers announce the booking confirmation.
- **Email display** added for the patient to reference.

## Timezone Handling

All slot times are displayed in PKT (UTC+5). The `PKT_OFFSET_HOURS = 5` constant is defined once in `utils/datetime.ts` and imported where needed. The ISO 8601 offset (`+05:00`) is computed via `String(PKT_OFFSET_HOURS).padStart(2, '0')` in the review step.

## Focus Management

After every step transition, keyboard focus moves to the new step heading via `requestAnimationFrame` + `querySelector` for `[role="heading"], h1, h2, h3`. This ensures screen reader and keyboard users are always positioned at the top of the new step.

## Validation Gate (green)

- `npx tsc --noEmit` → 0 errors
- `npx eslint .` → exit 0, 0 errors (pre-existing warnings only)
- `npx prisma validate` → schema valid
- No schema changes were required for Milestone 6.7.

## Remaining follow-up (manual)

Manual E2E checks per `.ai/testing.md` Category 19 (PUB-BKG-*) — requires a live DB/network.
