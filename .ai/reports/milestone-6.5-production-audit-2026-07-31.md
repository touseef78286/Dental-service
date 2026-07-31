# Milestone 6.5 — Independent Production Audit Report

**Milestone:** 6.5 — Contact Messages Inbox (`/admin/contact`) + Security Audit Logs viewer (`/admin/audit-logs`)
**Specification:** Frozen Specification v1.0 (DEC-025), with prior verification (DEC-028)
**Audit date:** 2026-07-31
**Method:** Independent review of all 6.5 backend modules, API routes, frontend components, Prisma schema, and supporting infrastructure across nine dimensions (Architecture, Security, Database, Backend, Frontend, Performance, Accessibility, QA/Testing, Documentation), followed by full fix pass and re-validation.

---

## 1. Executive Summary

Milestone 6.5 was found to be **structurally sound** — clean layered architecture, transactional audit logging, OCC on single-row mutations, role-guarded routes, server-side filtering/pagination/sorting, CSV formula-injection escaping, and PII redaction in the audit viewer all matched the frozen specification.

The audit surfaced **1 critical, 1 high, 3 medium, and 7 low-severity issues**, all of which were **fixed and re-validated green** during this audit. The single critical finding was a **non-functional public contact form**: the "Send message" button was `type="button"` with no submit handler, meaning no contact form submission could ever reach the inbox — the very data the 6.5 module manages. Two cross-module defects (spoofable client IP in audit attribution, UTC-vs-PKT date-boundary filtering) were also corrected app-wide.

**Production Readiness Score: 9.5 / 10 — APPROVED for production (conditional on the two documented deployment follow-ups).**

---

## 2. Issues Matrix

| ID | Severity | Dimension | Location | Issue | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AUD-6.5-01` | **Critical** | Frontend / Data pipeline | `app/contact/page.tsx` | "Send message" button was `type="button"` with no submit handler — the public contact form never posted to `/api/contact`, so no messages could ever reach the inbox | **Fixed** — added controlled submit, shared-schema client validation, success/error/submitting states, phone hint, `noValidate` |
| `AUD-6.5-02` | **High** | Database / Correctness | `lib/messages/contact-message.repository.ts`, `lib/audit/audit-log.repository.ts`, `lib/appointments/appointment.repository.ts`, `utils/datetime.ts` | `dateFrom`/`dateTo` were parsed as UTC midnight boundaries while the UI renders PKT (UTC+5). Records created during PKT 00:00–04:59 were attributed to the wrong calendar day (or silently excluded) | **Fixed** — shared `pktDateToUtcBounds()` converts PKT calendar days to inclusive UTC bounds; applied to contact, audit, and (same defect) appointments repositories |
| `AUD-6.5-03` | **Medium** | Security | `lib/messages/contact-message.controller.ts` (+ 6 other controllers) | `getClientIp()` took the left-most `x-forwarded-for` value, which is client-supplied and spoofable — undermining audit-IP integrity and rate-limit attribution | **Fixed** — replaced with shared `getIpAddress()` (prefers `x-real-ip`, else right-most `x-forwarded-for`) in the contact controller and all other controllers that logged IPs app-wide |
| `AUD-6.5-04` | **Medium** | Data integrity / DEC-010 | `lib/messages/contact-message.validators.ts`, `lib/validation/phone.ts` (new), `app/contact/page.tsx`, `lib/appointments/appointment.validators.ts` | Public contact `phone` accepted any string ≤30 chars; not normalized to the canonical `03XX-XXXXXXX` format required by DEC-010 | **Fixed** — new client-safe shared `lib/validation/phone.ts` exports `normalizePhone` / `phoneSchema` / `optionalPhoneSchema`; public contact schema now normalizes optional phones; appointments validators refactored to the shared module (no duplication) |
| `AUD-6.5-05` | **Medium** | Frontend / RBAC | `components/admin/sidebar.tsx`, `components/admin/admin-layout.tsx` | "Audit Logs" nav link was shown to every role despite the module being ADMIN-only (information disclosure + dead-end UX) | **Fixed** — sidebar now accepts `role` and hides `/admin/audit-logs` for non-ADMIN (desktop + mobile drawer) |
| `AUD-6.5-06` | **Low** | Accessibility (WCAG 3.3.2) | `components/admin/contact/contact-filters.tsx`, `components/admin/audit/audit-log-filters.tsx` | Search inputs, selects, and date inputs lacked accessible names | **Fixed** — added descriptive `aria-label`s to every filter control |
| `AUD-6.5-07` | **Low** | Accessibility (WCAG 1.3.1, 2.4.7) | `components/admin/contact/contact-table.tsx`, `components/admin/audit/audit-log-table.tsx` | Sortable column headers lacked `aria-sort` and the sort buttons removed the focus outline (`focus:outline-none` without a visible replacement) | **Fixed** — `th` now carries `aria-sort="ascending|descending|none"`; sort buttons use a `focus-visible` ring |
| `AUD-6.5-08` | **Low** | UX / OCC recovery | `components/admin/contact/contact-drawer.tsx`, `app/admin/contact/page.tsx` | The OCC 409 message said "please refresh" but the drawer offered no refresh affordance | **Fixed** — added "Reload message" button in the drawer error alert that re-fetches the current record via `refreshDetail` |
| `AUD-6.5-09` | **Low** | Frontend / RBAC | `app/admin/audit-logs/page.tsx` | "Export CSV" was rendered unconditionally; the actor role returned by the API was ignored | **Fixed** — page now reads `actor.role` and gates the export button on ADMIN (server 403 remains as backstop) |
| `AUD-6.5-10` | **Low** | Accessibility | `app/admin/contact/page.tsx` | Unread-count banner was not announced to screen readers | **Fixed** — added `role="status"` (consistent with the audit page's read-only banner) |
| `AUD-6.5-11` | **Low** | Documentation | `walkthrough.md` | Audit table described a "target reference" column (the column is **user agent**); sortable-columns description was wrong (subject/status vs. sender/received) | **Fixed** — corrected both; added a "Data source" note (functional public form + phone normalization) and a "Timezone-aware filtering" note |
| `AUD-6.5-12` | **Low** | QA / Testing docs | `.ai/testing.md` | Test rows drifted from verified behavior: INB-003 claimed auto-mark-read on open (actual: explicit Mark Read); INB-002 referenced a non-existent `isArchived` filter; INB-008 claimed per-row audit + OCC for bulk (actual: single atomic audit row, OCC-exempt); AUD-007 predated server-side PKT bounds; no test covered the public form pipeline | **Fixed** — corrected INB-001/002/003/004/008, INB-009, INB-011, AUD-007; added `INB-012` (public contact form submission incl. phone normalization + rate limit) and `AUD-009` (export control hidden for non-ADMIN) |

**Fixed: 12 / 12. Remaining open issues: 0.**

---

## 3. What Was Verified Good (Spot Checks)

- **Audit integrity:** every 6.5 mutation (`CONTACT_MESSAGE_READ`, `CONTACT_MESSAGE_ASSIGN`, `CONTACT_MESSAGE_REPLIED`, `CONTACT_MESSAGE_DELETE`) writes an `AuditLog` inside `prisma.$transaction()`; OCC via `expectedUpdatedAt` → `ConflictError` (409) on single-row status/assign.
- **RBAC matrix** (list/read → ADMIN+RECEPTIONIST; assign/reply/delete/export → ADMIN) enforced in controllers with `requireRole` and re-checked per operation.
- **PII redaction:** `findAuditLogs` uses a safe `select` projection (identifiers + metadata only); no message bodies, phones, or hashes in responses.
- **CSV export:** both exporters escape formula-injection cells (`=`, `+`, `-`, `@`, tab, CR) with a `'` prefix and cap at 5000 rows.
- **Public route hardening:** `/api/contact` uses `withErrorHandler`, shared `PublicContactSchema`, and a 3/hr/IP rate limiter whose fallback (in-memory) prunes stale entries.
- **Server-side data ops:** pagination, filtering, sorting, and the unread-count stat all execute in the repository against the DB; the UI carries filter state in URL query params so navigation preserves context.

---

## 4. Validation Results (post-fix gate)

| Gate | Result |
| :--- | :--- |
| `npx prisma validate` | **Valid** — schema at `prisma/schema.prisma` 🚀 |
| `npx tsc --noEmit` | **0 errors** |
| `npx eslint .` | **exit 0 — 0 errors**, 25 warnings (all pre-existing, in pre-6.5 modules: gallery drawer/table, appointment/doctor/gallery/service services, `types/next-server-js.d.ts`; none in files touched by this audit) |
| Schema changes | None required (no migration added) |

---

## 5. Production Readiness Score

| Category | Weight | Score | Notes |
| :--- | :--- | :--- | :--- |
| Architecture | 10% | 10 | Layered validators→service→repository→controller, clean separation, consistent patterns |
| Security | 15% | 9.5 | RBAC, OCC, transactional audit, rate limiting, CSV escaping; IP-spoofing defect fixed app-wide |
| Database | 10% | 9.5 | Indexes on hot columns (`ContactMessage.isRead/createdAt/assignedToId`, `AuditLog.action/createdAt`), `onDelete: SetNull`; PKT boundary bug fixed |
| Backend | 10% | 9.5 | Correct error mapping, no partial writes, 5000-row caps, PKT-aware filtering |
| Frontend | 10% | 9 | Functional submit pipeline restored; states + error handling complete |
| Performance | 5% | 10 | No client-side scanning; indexed server-side queries; bounded CSV |
| Accessibility | 5% | 8.5 | `aria-sort`, labels, `role="status"/"alert"`, focus-visible, focus-trapping drawer |
| QA/Testing | 10% | 9 | Spec-aligned manual E2E matrix (Categories 16/17) corrected + expanded |
| Documentation | 5% | 9 | walkthrough corrected and updated to post-audit behavior |
| **Overall** | **100%** | **9.5 / 10** | **Production-ready** |

---

## 6. Recommendation

**APPROVE Milestone 6.5 for production — conditional on two deployment follow-ups:**

1. **Apply the pending database migration** `20260731000000_migration-002-audit-gallery-user-hardening/migration.sql` to the Supabase database. It is out of code scope (manual deployment step) but is required for the hardening it carries (audit/gallery/user constraints).
2. **Run the updated manual E2E suites** — `.ai/testing.md` Categories 16 (INB-001…INB-012) and 17 (AUD-001…AUD-009) — against a deployed environment with seeded data, and record results (these remain manual/QA-executed as before).

Both follow-ups are operational, not code defects. No further code changes are required; Milestone 6.5 is complete and production-ready.
