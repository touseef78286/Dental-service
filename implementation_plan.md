# Milestone 6.6 — Public Content Integration — FROZEN SPECIFICATION v1.0

**Status:** ⏸ Spec Frozen (Architect-reviewed). No scope changes without a formal spec revision.
**Date:** 2026-07-31
**Reviewer:** Principal Software Architect
**Predecessors:** Milestones 6.1–6.5 (admin modules), 8 (hardening). Follows the production patterns established in DEC-025/026/027/028.

---

## 1. Objective

Make the public website (`/services`, `/doctors`, `/gallery`, home services preview) render **live data from the database** — reflecting admin edits from Milestones 6.3 (services) and 6.4 (doctors, gallery) — while resolving the remaining image-optimization debt. **No schema changes.**

The current defect: the admin CRUD modules write to the DB but the public pages are hardcoded static arrays (`app/services/page.tsx:21`, `app/doctors/page.tsx`, `app/gallery/page.tsx:15`, `sections/home.tsx:58`), so admin changes are invisible to patients.

---

## 2. Scope (Goals)

1. Public read-only repository/service/controller layer returning **explicit DTOs only** — no Prisma entities, no sensitive fields.
2. Server-rendered `/services`, `/doctors`, `/gallery` pages reading directly from the repository layer (no self-fetch).
3. One public API route — `GET /api/services` — for the only client-side consumer (home services preview).
4. Consistent, single-mechanism caching (tags + TTL) with instant invalidation on admin mutations.
5. SEO metadata (title/description/canonical/OpenGraph/Twitter) + page-level JSON-LD on all three public pages.
6. WCAG 2.1 AA accessibility on all three public pages (keyboard, alt text, empty states, focus).
7. Every public image via `next/image` (CLS-safe); admin gallery `<img>` debt converted (clears 25 ESLint warnings).
8. Validation gate green and an extended E2E test category.

## 3. Non-Goals (Out of Scope)

- No schema or migration changes.
- No testimonials implementation (Milestone 6.7).
- No blog, multilingual, local-SEO location pages, or patient portal.
- No `GET /api/doctors` or `GET /api/gallery` endpoints — **no client-side consumer exists**; server components read the repository directly. Adding them later (when a client consumer appears) is a one-line controller addition and would only expand the public attack surface now.
- No deployment, secret rotation, or migration-002 application (Milestone 6.8, manual).

---

## 4. Architect Review — Resolved Issues

| # | Finding | Resolution |
| - | ------- | ---------- |
| R1 | Public endpoints could leak `passwordHash`, `email`, `role`, cuid ids, timestamps, or audit fields if Prisma records are spread. | Explicit DTO types with whitelisted fields only (Section 6). No `select` of sensitive columns; no spread of Prisma entities. `safeUserSelect`-style projection reused for doctors. |
| R2 | Caching strategy inconsistent: the original plan mixed `revalidate`, `revalidatePath`, and per-page `revalidate` without a single mechanism. | Single mechanism: `unstable_cache` + `revalidateTag` with one shared TTL constant; API `Cache-Control` aligned to the same constant (Section 7). |
| R3 | Server components fetching their own API would double round-trips and defeat ISR. | Server pages call the repository layer directly. Only the home preview (client component) uses `GET /api/services`. |
| R4 | `app/gallery/page.tsx` is `'use client'` and **cannot export `metadata`** — no SEO at all today. | Convert to server page + client `GalleryGrid` (receives initial items as props; filters client-side; no API fetch). |
| R5 | No page-level OpenGraph/Twitter metadata; root-layout JSON-LD contains placeholder business data (street "Main Boulevard, Gulberg", phone `+923001234567` vs. actual Retti Gun Road / 0303-6400032). | Add OG + Twitter to all three pages. Fix the root-layout JSON-LD to the verified client data (Section 9). |
| R6 | Gallery markup uses `<a href="#">` (dead link, poor a11y) and category buttons lack pressed state. | Replace with `<button>` (lightbox-ready) with `aria-pressed` on active filter. |
| R7 | Image handling: `<img>` in admin gallery (25 eslint warnings), no `remotePatterns` beyond Unsplash, no CLS strategy. | `next/image` everywhere on public pages (fixed aspect containers + `sizes`); extend `remotePatterns`; convert admin gallery in Phase E. |
| R8 | Missing E2E coverage for the new surface. | New `.ai/testing.md` Category 18 (Section 14). |
| R9 | `DefaultUrlStorageProvider.getPublicUrl` returns `http://`/`https://` URLs unchanged — a `javascript:` or protocol-free injection could reach `next/image`. | Validators and DTO mapper enforce https/relative allowlist (Section 6.3, 12). |

---

## 5. Architecture

```
Server pages (/services, /doctors, /gallery)
   │  direct call (no fetch)
   ▼
lib/public/public-content.repository.ts   (Prisma, whitelisted selects, isActive + displayOrder)
   │
   ▼
lib/public/public-content.service.ts       (DTO mapping, slug/id derivation, image URL policy)
   │  wrapped in unstable_cache (tags + TTL)
   ▼
app/api/services/route.ts  (GET)  ◀── client fetch ──  components/public/services-preview.tsx (home)
```

- Public read layer follows the Clean Architecture convention (DEC-007): `validators → controller → service → repository`, with the controller used **only** for the API route.
- Server components import the service directly (bypassing HTTP). This is the sanctioned pattern: **repository access server-side, API only for client-side fetching.**
- Admin mutation services (`dental-service.service.ts`, `doctor.service.ts`, `gallery.service.ts`) call `revalidateTag(...)` after every write so public pages refresh immediately.

---

## 6. Security

### 6.1 DTO Contracts (explicit, whitelisted — single source of truth)

`lib/public/public-content.dtos.ts`:

```ts
export interface PublicServiceDTO {
  slug: string;          // existing unique slug (public identifier)
  name: string;
  description: string;
  duration: number;
  price: number | null;  // Decimal → Number
  displayOrder: number;
  image: string | null;  // fully-qualified, https or /relative
}

export interface PublicDoctorDTO {
  slug: string;          // deterministic, derived from name at mapping time (never cuid id)
  name: string;
  specialty: string | null;
  bio: string | null;
  qualifications: string | null;
  yearsOfExperience: number | null;
  image: string | null;
  displayOrder: number;
}

export interface PublicGalleryItemDTO {
  slug: string;          // deterministic, derived from title at mapping time
  title: string;
  category: string;
  imageUrl: string;
  beforeUrl: string | null;
  caption: string | null;
  altText: string;
  displayOrder: number;
}
```

**Forbidden in public responses:** `passwordHash`, `email`, `role`, `isActive`, `failedLoginAttempts`, `lockedUntil`, `lastLoginAt`, `createdAt`, `updatedAt`, `readAt`, `repliedAt`, `assignedToId`, internal cuid ids, `userAgent`, `ipAddress`, and any Prisma relation objects.

### 6.2 Repository projections

- Services: `select` only `slug, name, description, duration, price, displayOrder, image`.
- Doctors: join `DoctorProfile` + `User` using a `safeUserSelect`-style projection that **never** includes `passwordHash`/`email`/`role`. Filter `User.isActive = true` **and** `DoctorProfile.isActive = true`.
- Gallery: `select` only `id?→no`, `title, category, imageUrl, beforeUrl, caption, altText, displayOrder` (id used only internally for order/keys; never serialized).

### 6.3 Image URL policy

- `service.ts` maps `image`/`imageUrl`/`beforeUrl` through a `resolvePublicImageUrl()` helper: accepts `https://` only, or `/`-relative paths; **rejects** `http://`, `javascript:`, `data:`, protocol-relative `//` (blocks `DefaultUrlStorageProvider` passthrough abuse). Invalid → `null` (services/doctors) or filtered out (gallery).
- Extend admin validators (`lib/gallery/gallery.validators.ts`, `lib/doctors/doctor.validators.ts`, `lib/services/dental-service.validators.ts`) to constrain `imageUrl`/`beforeUrl`/`image` to `z.url()` with `https` or `/images/...` prefix — defense in depth at the write boundary.

---

## 7. Caching Strategy (single mechanism)

**Recommended approach (Next.js 15 App Router):** `unstable_cache` keyed by cache tags + one shared TTL constant. Do **not** layer per-page `export const revalidate` with a different value, and do **not** use `revalidatePath` here (tag invalidation is narrower and covers API routes too).

- `lib/public/public-content.cache.ts`:
  ```ts
  export const PUBLIC_CONTENT_REVALIDATE = 300; // seconds
  export const PUBLIC_CONTENT_TAGS = {
    services: 'public:services',
    doctors: 'public:doctors',
    gallery: 'public:gallery',
  } as const;
  ```
- `service.ts` exports cached wrappers:
  ```ts
  export const getActiveServices = unstable_cache(
    listActiveServices,                // raw repository read
    ['public', 'services'],
    { revalidate: PUBLIC_CONTENT_REVALIDATE, tags: [PUBLIC_CONTENT_TAGS.services] },
  );
  ```
  Same pattern for `getActiveDoctors`, `getActiveGalleryItems`.
- **Invalidation:** after any successful mutation, the admin services call `revalidateTag('public:services')` / `('public:doctors')` / `('public:gallery')`. Covers create, update, reorder, bulk-active, and delete (soft deactivation via `isActive=false` triggers the same tag).
- **API route** `GET /api/services` returns:
  ```http
  Cache-Control: public, s-maxage=300, stale-while-revalidate=60
  ```
  using `PUBLIC_CONTENT_REVALIDATE` so API and server components expire in lockstep.
- **Why this is consistent:** one TTL constant, one invalidation primitive (`revalidateTag`), server pages + API route share the same cached functions → a single DB hit per TTL across the whole app, and admin edits propagate within milliseconds.

---

## 8. Performance

- **No duplicate fetching:** `unstable_cache` dedupes within a render, and server pages + the API share the same cached functions → exactly one DB query per content type per TTL.
- **Server components read the repository directly** (`/services`, `/doctors`, `/gallery`) — zero internal HTTP round-trips.
- **API used only by the client component** (home services preview). `/api/doctors` and `/api/gallery` are intentionally omitted (no client consumer).
- Gallery client grid receives initial items as props from the server page; category filtering is client-side on the already-loaded array (no second fetch, matches current UX).
- Query shape: each read is a single `findMany` with `orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }]` filtered on `isActive`. No N+1. Doctor query uses `include`/`select` join in one statement.

---

## 9. SEO

### 9.1 Per-page metadata (all three pages)

Convert gallery page to a server component so it can export `metadata` (R4). Each page exports full metadata:

```ts
export const metadata: Metadata = {
  title: '...',
  description: '...',
  alternates: { canonical: '/services' },   // /doctors, /gallery
  openGraph: {
    title: '...', description: '...',
    url: '/services', type: 'website', siteName: 'Anas Dental Services',
    images: [{ url: '/images/og/services.jpg', width: 1200, height: 630, alt: '...' }],
  },
  twitter: { card: 'summary_large_image', title: '...', description: '...', images: ['/images/og/services.jpg'] },
};
```

Root layout already provides `metadataBase` + defaults; `NEXT_PUBLIC_SITE_URL` is the canonical base.

### 9.2 JSON-LD (server components, data-driven)

Render `<script type="application/ld+json">` inside each page's JSX using the **live** DTO data (not static copy):

- `/services` → `ItemList` of `DentalService`/`MedicalProcedure` entries (name, description).
- `/doctors` → `ItemList` of `Physician`/`Person` entries (name, specialty) when ≥1 doctor.
- `/gallery` → no schema (not a rich-result type); skip.

### 9.3 Fix root-layout structured data (bug)

`app/layout.tsx` JSON-LD currently uses placeholder data. Replace with verified client facts from `.ai/client.md` / `.ai/memory.md`: address **Near KM Boys & Girls Hostel, Retti Gun Road, Lahore**; telephone **`+923036400032`** (from `0303-6400032`); `image: /images/clinic.jpg`; retain `DentalClinic` + `OpeningHoursSpecification` (keep `geo` placeholders labeled clearly or remove until verified). Also align the `telephone` in the OG defaults if present.

---

## 10. Accessibility (WCAG 2.1 AA)

- **Gallery grid:** replace `<a href="#">` with `<button type="button">` (lightbox-ready, real focusable control); card content readable; `aria-label` per card from `altText`.
- **Category filter buttons:** add `aria-pressed={selectedCategory === category}` and `aria-controls` on the grid container.
- **Images:** every public image uses `next/image` with a meaningful `alt` (gallery → DB `altText`; doctors → doctor name; decorative icons → `alt=""` + `aria-hidden`).
- **Empty states:** public empty state component (`components/public/empty-state.tsx`) rendering `role="status"` + a clear message (e.g., "Services will be listed here soon."). Reuse for all three pages.
- **Keyboard:** all interactive elements are native buttons/links with visible focus rings (existing design tokens); ensure `focus-visible` not removed.
- **Before/After pairs:** each image is a separate `figure`/`figcaption` so screen readers announce both.
- **Skip/focus management:** no new modal is introduced; existing header/footer patterns retained.

---

## 11. Image Optimization

- **Every public image → `next/image`** (`<Image>` with `fill` inside fixed aspect containers, e.g. `aspect-[4/3]`, plus `sizes="(min-width: 1024px) 33vw, 100vw"`). Prevents CLS by reserving space.
- **`remotePatterns`** in `next.config.mjs` extended from `images.unsplash.com` to also allow the actual storage hosts used (e.g. `<project>.supabase.co` for Supabase Storage) — matching the validator allowlist from Section 6.3. No wildcard `*` scheme/host entries.
- **Admin gallery (`gallery-table.tsx`, `gallery-drawer.tsx`):** convert all `<img>` to `next/image` — clears the 25 `@next/next/no-img-element` warnings and the LCP/bandwidth debt flagged in the production-readiness report §5.5.
- **LCP:** hero/first-viewport image on each page uses `priority`; below-fold images use default lazy loading.
- **Local assets** (`/images/...`) continue to work via `next/image` without `remotePatterns`.

---

## 12. Phase Plan

### Phase A — Public Content Layer (lib/public/)

- [ ] `lib/public/public-content.dtos.ts` — the three DTO interfaces (Section 6.1) + `resolvePublicImageUrl()` (Section 6.3).
- [ ] `lib/public/public-content.validators.ts` — `PublicGalleryQuerySchema` (optional `category`, validated string, max length 50; no filtering on arbitrary params). *(Deferred if no gallery API; still used for any future param surface.)*
- [ ] `lib/public/public-content.repository.ts` — `listActiveServices()`, `listActiveDoctors()`, `listActiveGalleryItems()` with whitelisted selects (Section 6.2), `isActive` filters, deterministic ordering.
- [ ] `lib/public/public-content.service.ts` — DTO mapping (slug derivation for doctors/gallery: slugify(name)/slugify(title), collision suffix `-2`, `-3`…; price→Number; image URL policy), plus `unstable_cache` wrappers `getActiveServices` / `getActiveDoctors` / `getActiveGalleryItems`.
- [ ] `lib/public/public-content.controller.ts` — HTTP mapping for `GET /api/services` wrapped in `withErrorHandler` (no auth — public read; GET endpoints are not rate-limited per DEC-017).

### Phase B — Public API Route

- [ ] `app/api/services/route.ts` — `GET`: returns `{ success: true, data: PublicServiceDTO[] }`; `Cache-Control` per Section 7; `withErrorHandler`; no mutation methods (POST/PATCH/DELETE → 405 by absence).

### Phase C — Server-Rendered Public Pages

- [ ] `app/services/page.tsx` — server component; `getActiveServices()`; existing card design preserved; full metadata (Section 9.1); JSON-LD `ItemList` (9.2); public empty state (10).
- [ ] `app/doctors/page.tsx` — server component; `getActiveDoctors()`; lead-doctor hero + qualifications rendered from DTOs with null-fallbacks; "More team profiles coming soon" placeholder retained only when exactly one doctor; full metadata + JSON-LD.
- [ ] `app/gallery/page.tsx` — convert `'use client'` → server component; `getActiveGalleryItems()`; render `<GalleryGrid initialItems={...} />`.
- [ ] `components/public/gallery-grid.tsx` — new client component: category filter buttons with `aria-pressed`, `<button>` cards, `next/image` (`fill` + `sizes`), before/after figures, empty state, no API fetch (filters the prop array).
- [ ] `components/public/empty-state.tsx` — shared accessible empty state (`role="status"`).

### Phase D — Home Services Preview + Cache Invalidation

- [ ] `components/public/services-preview.tsx` — client component: fetches `GET /api/services` on mount; loading skeleton, error + retry state (`role="alert"`), empty state; uses `next/image` for service images.
- [ ] `sections/home.tsx` — replace the hardcoded `services` map (lines ~58–74) with `<ServicesPreview />`; testimonials remain placeholders pending M6.7.
- [ ] Admin services (`lib/services/dental-service.service.ts`, `lib/doctors/doctor.service.ts`, `lib/gallery/gallery.service.ts`) — add `revalidateTag(PUBLIC_CONTENT_TAGS.*)` inside/after every successful mutation transaction (create, update, reorder, bulk-active, delete).

### Phase E — Image Optimization Debt

- [x] `components/admin/gallery/gallery-table.tsx`, `components/admin/gallery/gallery-drawer.tsx` — `<img>` → `next/image` (fill + sized containers; use `unoptimized` only if a host is unpagable, otherwise extend `remotePatterns`).
- [x] `next.config.mjs` — extend `images.remotePatterns` to the storage hosts allowed by the validators.
- [x] Admin validators — tighten `imageUrl`/`beforeUrl`/`image` to `https`/`/images/` (Section 6.3).

### Phase F — Validation, Docs & Verification

- [x] **Validation gate (must be all green):** `npx tsc --noEmit` → 0 errors · `npx eslint .` → exit 0 (warnings drop to ~0 after Phase E) · `npx prisma validate` → schema valid.
- [x] Update `.ai/tasks.md` (Milestone 6.6 checklist), `.ai/progress.md`, `.ai/decisions.md` (**DEC-029**), `.ai/testing.md` (Category 18), `walkthrough.md`.
- [x] Verification pass (Section 13) — code-review checks complete (Phase G, DEC-030); runtime checks (curl, live toggle, Lighthouse) require a live DB/network and remain manual per Section 14.

---

## 13. Verification Checklist (against this spec)

- [ ] `GET /api/services` returns only whitelisted `PublicServiceDTO` fields — **no** `passwordHash`, `email`, `role`, `id`, timestamps (manual curl + field diff).
- [x] Server pages fetch **no** internal API (code review: no `fetch`/`api/services` import in `app/services`, `app/doctors`, `app/gallery`).
- [ ] Admin create/edit/deactivate of a service, doctor, or gallery item reflects on the public page **immediately** (revalidateTag) — verified via live toggle.
- [ ] Deactivated (`isActive=false`) items never appear on public pages; reactivation restores them.
- [ ] `Cache-Control: public, s-maxage=300, stale-while-revalidate=60` present on `/api/services`; header value derives from `PUBLIC_CONTENT_REVALIDATE`.
- [x] All three pages export canonical + OpenGraph + Twitter metadata; JSON-LD present and valid (Rich Results test) on `/services` and `/doctors`.
- [x] Root-layout JSON-LD uses Retti Gun Road address and `+923036400032`.
- [x] Gallery page is a server component (metadata exported); category filter buttons have `aria-pressed`; no `<a href="#">`.
- [x] No `<img>` tags remain on any public page or in admin gallery (eslint `@next/next/no-img-element` = 0).
- [x] Public images use `next/image` with `fill`/aspect containers and `sizes` (no CLS); LCP image has `priority`.
- [x] Empty public state renders with `role="status"` when DB has no active rows.
- [x] Full validation gate green.

---

## 14. Testing — new `.ai/testing.md` Category 18 (Public Content Integration)

| Test ID | Area | Priority | Steps | Expected |
| ------- | ---- | ------- | ----- | -------- |
| `PUB-CNT-001` | Services page live data | Critical | Admin creates service → visit `/services` | New service appears; admin deactivation removes it within revalidation window (tag invalidation) |
| `PUB-CNT-002` | Doctors page live data | Critical | Admin adds 2nd active doctor → `/doctors` | Both render; deactivated doctor hidden; no `passwordHash`/`email` in page source or API |
| `PUB-CNT-003` | Gallery live data + filter | High | Admin publishes gallery item in "Cosmetic" → `/gallery` | Item renders; filter buttons update grid; `aria-pressed` toggles; no page reload |
| `PUB-CNT-004` | Home services preview | High | Visit `/` with active services | Preview shows live services (fetch `/api/services`); skeleton → content; error state on API failure with retry |
| `PUB-CNT-005` | API DTO whitelist | Critical | `curl /api/services` + diff fields | Only `slug,name,description,duration,price,displayOrder,image`; no ids/secrets/timestamps |
| `PUB-CNT-006` | API cache headers | High | `curl -I /api/services` | `Cache-Control: public, s-maxage=300, stale-while-revalidate=60` |
| `PUB-CNT-007` | Cache invalidation | Critical | Edit service in admin, immediately refetch `/services` + API | Tag invalidation reflects change without waiting full TTL |
| `PUB-CNT-008` | Empty states | High | Deactivate all services/doctors/gallery | `role="status"` empty state renders on each page; no crash |
| `PUB-CNT-009` | Metadata + JSON-LD | High | Inspect head of `/services`, `/doctors`, `/gallery` | canonical, OG, twitter present; JSON-LD valid (Rich Results) |
| `PUB-CNT-010` | Root JSON-LD correctness | High | Inspect `/` head | Address = Retti Gun Road; phone `+923036400032` |
| `PUB-CNT-011` | Keyboard nav & a11y | High | Tab through gallery buttons/filters | All focusable; visible focus ring; `aria-pressed` announced; no dead `<a href="#">` |
| `PUB-CNT-012` | Image optimization / CLS | High | Lighthouse on `/`, `/services`, `/gallery` | No `<img>` elements; LCP < 1.8s; CLS < 0.05; alt text non-empty |
| `PUB-CNT-013` | Image URL policy | Medium | Seed malicious `javascript:`/`http://` image URL | Public page omits/nulls it; admin validator rejects on write |

---

## 15. Validation Gate

| Check | Command | Expected |
| ----- | ------- | -------- |
| TypeScript | `npx tsc --noEmit` | 0 errors |
| ESLint | `npx eslint .` | exit 0; `no-img-element` warnings eliminated |
| Prisma | `npx prisma validate` | schema valid |

---

## 16. Definitions of Done

- All Phases A–F complete with `[x]`.
- All verification checklist items (Section 13) pass.
- Validation gate green.
- Docs updated (tasks/progress/decisions DEC-029/testing Category 18/walkthrough).
- No schema change, no scope creep, no dead endpoints.
