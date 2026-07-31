# End-to-End (E2E) Test Suite & Quality Assurance Strategy

This document serves as the canonical test matrix and quality assurance specification for Anas Dental Services. It defines the exhaustive E2E test scenarios, regression suites, security checks, accessibility validations, performance targets, and operational verification checklists.

---

## 1. Overview & Execution Matrix

### Implementation Status Mapping
- **Implemented Modules**: Public Website, Appointment Booking Wizard, Contact Form & API, Native JWT Admin Authentication & Middleware Authorization, Database Layer, Rate Limiting, SEO Foundation, Admin Dashboard Modules (Milestones 6.1â€“6.4), Contact Messages inbox & Audit Log Viewer (Milestone 6.5), Public Content Integration (Milestone 6.6), Public Booking Experience (Milestone 6.7).
- **Pending Implementation**: None.
- **Not Started**: Patient Portal.

---

## 2. Exhaustive E2E Test Scenarios

### Category 1: Public Website

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PUB-001` | Homepage Load | Critical | Server running | 1. Navigate to `/`.<br>2. Observe LCP and layout rendering. | Homepage renders with Hero, Value Proposition, Services summary, and Contact summary cleanly within 1.5s. | Slow 3G network connection. | Server returns 500 error or page displays blank screen. |
| `PUB-002` | Global Header Navigation | High | Homepage loaded | 1. Click "Services", "About", "Doctors", "Gallery", "Contact", "Book Appointment" links. | Each link navigates to the target page with 200 HTTP status code and updates URL canonical path. | Rapid successive clicks. | Navigation breaks or renders 404 page. |
| `PUB-003` | Mobile Navigation Menu | High | Viewport <= 768px | 1. Open hamburger menu.<br>2. Click a link.<br>3. Close menu via backdrop/ESC. | Menu slides open, trap focus inside menu, close smoothly on link click or ESC. | Resizing window while menu is open. | Menu stays open, overlaps text, or loses keyboard focus. |
| `PUB-004` | Footer Links & Business Info | Medium | Any page | 1. Scroll to footer.<br>2. Click phone link, email link, address map link. | Phone link triggers `tel:`, email triggers `mailto:`, map opens external Google Maps link safely with `rel="noopener"`. | Disabled protocol handlers in browser. | Unsafe target blank links without `rel="noopener"`. |
| `PUB-005` | Image Assets & Alt Text | Medium | Public pages | 1. Inspect all images (Doctors, Gallery, Hero). | All images load WebP/optimized formats, display valid non-empty `alt` text, no 404s. | Image CDN failure. | Broken image icons or missing text accessibility descriptions. |

---

### Category 2: Appointment Booking Wizard

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BOK-001` | Full End-to-End Booking | Critical | DB seeded, active services exist | 1. Navigate to `/book`.<br>2. Select "Family Dentistry".<br>3. Pick available date.<br>4. Pick available time slot.<br>5. Fill Patient info.<br>6. Confirm modal.<br>7. Submit. | Success screen displays generated Appointment Number (e.g. `ADS-2026-0001`), Date, Time, Service details, and next steps. DB row inserted. | Simultaneous booking of same slot by another user. | Duplicate booking creates double reservation or DB throws 500. |
| `BOK-002` | Deep Link Pre-selection | High | Service "family-dentistry" exists | 1. Navigate directly to `/book?service=family-dentistry`. | Step 1 automatically pre-selects "Family Dentistry" card and highlights it visually. | Invalid service slug in URL (`/book?service=invalid`). | Page crashes or blocks user from selecting a valid service. |
| `BOK-003` | Date Calendar Availability | High | ClinicSettings loaded | 1. Select date.<br>2. Observe time slot loading state. | Available slots load via `GET /api/appointments/availability`. Past dates, closed days (e.g. Sunday), and holidays are disabled. | Selecting a clinic holiday. | Closed days show as available or past slots allow booking. |
| `BOK-004` | Session Storage State Persistence | High | User on Step 3 (Patient Info) | 1. Fill partial info.<br>2. Refresh browser tab. | Wizard restores selected service, date, time slot, and patient name/email from `sessionStorage`. | Browser in Private/Incognito mode with restricted storage. | Progress is completely wiped on accidental page refresh. |
| `BOK-005` | Form Validation & Formatting | High | Step 3 of Wizard | 1. Submit empty patient form.<br>2. Enter invalid email and 3-digit phone. | Inline validation messages appear: "Name is required", "Invalid email", "Phone must be at least 10 digits". Submit button disabled. | Special characters in name or notes. | Form submits invalid payload to API. |
| `BOK-006` | Confirmation Modal & Duplicate Submit Protection | Critical | Step 4 Review | 1. Click "Confirm Booking".<br>2. Rapidly double-click submit button. | Confirmation modal opens. Double-click is prevented via disabled loading button. Single `POST /api/appointments` request dispatched. | Network lag during API request. | Double request creates two identical appointment rows in DB. |
| `BOK-007` | Network Offline & Retry Support | High | Step 4 Review | 1. Disconnect network.<br>2. Click submit.<br>3. Reconnect network.<br>4. Click "Retry". | Error state displayed with "Network failure" message and working "Retry" button. Submission succeeds on retry. | Intermittent Wi-Fi. | App enters broken state requiring full page refresh. |

---

### Category 3: Contact Form & API

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CNT-001` | Valid Contact Submission | High | `/contact` accessible | 1. Fill Name, Email, Phone, Message.<br>2. Submit form. | Success alert displayed, form cleared, row created in `ContactMessage` DB table. | Long message body (> 1000 chars). | Form hangs or shows generic 500 error. |
| `CNT-002` | Zod Validation Handling | Medium | `/contact` | 1. Enter invalid email and empty message.<br>2. Submit. | Inline errors displayed: "Invalid email", "Message must be at least 10 characters". | HTML injection in message. | Invalid payload sent to server. |
| `CNT-003` | Contact API Rate Limiting | Critical | Public endpoint | 1. Dispatch 6 consecutive `POST /api/contact` requests within 1 minute from same IP. | First 5 succeed (201 Created). 6th request receives HTTP 429 Too Many Requests with `Retry-After` header. | Shared corporate NAT IP address. | Unlimited requests allowed leading to spam database pollution. |

---

### Category 4: Admin Authentication & Session Management

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ATH-001` | Successful Admin Login | Critical | Admin user seeded in DB | 1. Navigate to `/admin/login`.<br>2. Enter valid email and password.<br>3. Submit. | Receives HTTP 200, sets `HttpOnly`, `Secure`, `SameSite=Lax` cookie `admin_session`. Redirects to `/admin`. AuditLog `LOGIN_SUCCESS` recorded. | Password with leading/trailing spaces. | Cookie set in `localStorage` or session rejected for valid user. |
| `ATH-002` | Invalid Credentials & Enumeration Protection | Critical | Admin login route | 1. Enter valid email + wrong password.<br>2. Enter invalid email + wrong password. | Both attempts return identical HTTP 401 response: "Invalid email or password". AuditLog `LOGIN_FAILURE` recorded. | SQL injection string in email field. | Error message reveals whether email exists (User Enumeration). |
| `ATH-003` | Account Lockout Security | Critical | Admin user seeded | 1. Submit 5 consecutive incorrect passwords for existing user. | 5th failure triggers lockout. User's `lockedUntil` set to +15 mins. Subsequent login attempt returns "Account is temporarily locked". AuditLog `LOGIN_FAILURE_LOCKED` recorded. | 6th attempt after 16 minutes. | User can brute force passwords indefinitely without lockout. |
| `ATH-004` | Logout & Cookie Invalidation | High | Active session | 1. Click "Logout" (or `POST /api/admin/logout`). | Session cookie overwritten with `expires: epoch 0`, cleared from browser. Subsequent protected requests fail. AuditLog `LOGOUT` recorded. | Back button click after logout. | Session remains active in browser memory. |
| `ATH-005` | Expired Session Handling | High | Session > 1 hour old | 1. Wait for JWT 1h expiration.<br>2. Request `/api/admin/session` or protected page. | Middleware / verifySession returns HTTP 401 or redirects to `/admin/login?from=/admin`. | System clock skew between client and server. | Expired token allows access indefinitely. |

---

### Category 5: Authorization & Role Protection

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `AUT-001` | Protected Page Route Guard | Critical | Unauthenticated user | 1. Navigate directly to `/admin` or `/admin/settings`. | Middleware intercepts request and redirects to `/admin/login?from=/admin`. | Accessing nested route `/admin/appointments/123`. | Unauthenticated user views admin page. |
| `AUT-002` | Protected API Route Guard | Critical | Unauthenticated user | 1. Send `GET /api/admin/session` or future admin API without cookie. | Middleware returns `HTTP 401 Unauthorized` with JSON error payload (no HTML redirect). | Sending invalid bearer token in Authorization header. | API returns 200 or 500 error instead of 401 JSON. |
| `AUT-003` | Deactivated Account Revocation | Critical | Admin user session active | 1. Admin logs in.<br>2. DB field `isActive` toggled to `false` by system.<br>3. User calls `requireRole` protected API. | `requireRole` checks DB `isActive` status and returns `HTTP 401 Unauthorized`. Session revoked. | Deactivated user attempts password reset. | Deactivated staff retains access until JWT expires (1 hour). |
| `AUT-004` | Role Privilege Separation | High | Users with ADMIN, DOCTOR, RECEPTIONIST | 1. Call endpoint guarded by `requireRole(['ADMIN'])` using RECEPTIONIST token. | Endpoint returns `HTTP 403 Forbidden` JSON response. | Role escalation attempt via body parameter tampering. | Lower role user accesses admin privilege endpoints. |

---

### Category 6: Admin Dashboard â€” Services & Clinic Settings (Milestone 6.3)

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SVC-001` | Dental Services List & Search | High | Admin logged in | 1. Navigate to `/admin/services`.<br>2. Filter by `search` and `isActive`.<br>3. Toggle column sorting. | Paginated services list renders cleanly. Search and status filters filter rows instantly. Column header clicks toggle sort order. | Empty search results. | Table fails to load or pagination breaks. |
| `SVC-002` | Create Service & Live Preview | High | Admin logged in | 1. Click "Add New Service".<br>2. Enter Name, Description, Duration, Price.<br>3. Observe Live Preview card.<br>4. Submit. | Live Preview card updates in real time. Service created, auto-slugified, and added to database. AuditLog `SERVICE_CREATE` recorded. | Special characters in service name. | Duplicate slug throws 500 instead of 409. |
| `SVC-003` | Duplicate Slug Prevention | High | Service "Family Dentistry" exists | 1. Attempt to create or edit service with slug `family-dentistry`. | Backend returns `HTTP 409 Conflict` with clear error: "A service with this slug already exists". | Editing existing service without changing slug. | Duplicate slug inserted breaking `@unique` DB constraint. |
| `SVC-004` | Deletion Safeguard (Appointment Dependency) | Critical | Service linked to 1+ appointments | 1. Click "Delete Service" for service with existing appointments.<br>2. Confirm deletion modal. | Backend returns `HTTP 409 Conflict` with explicit message directing admin to use soft deactivation (`isActive = false`) instead. DB row preserved. | Service with 0 appointments. | Service deleted causing orphaned foreign keys or cascade appointment wipe. |
| `SVC-005` | Service Reordering & Bulk Active | Medium | 2+ services exist | 1. Click Move Up / Move Down buttons.<br>2. Select multiple services and click "Enable / Disable Selected". | Services display order swapped atomically via transaction. Bulk active state updated. AuditLog recorded. | Reordering first or last item in list. | Display order out of sync or transaction fails halfway. |
| `SET-001` | Clinic Settings Update | Critical | Admin logged in | 1. Navigate to `/admin/settings`.<br>2. Change opening time, closing time, slot duration, working days.<br>3. Save. | Settings updated in DB (singleton `default` row). AuditLog `CLINIC_SETTINGS_UPDATE` recorded. | Setting `openTime >= closeTime` or `slotDuration <= 0`. | Invalid time bounds accepted corrupting availability calculations. |
| `SET-002` | Holiday Calendar Management | High | Admin logged in | 1. Switch to "Holiday Calendar" tab.<br>2. Add holiday date (e.g. `2026-12-25`) and reason.<br>3. Attempt to add duplicate date. | Holiday added to `ClinicHoliday` table. Duplicate date returns `HTTP 409 Conflict`. AuditLog recorded. | Date in past or invalid format. | Duplicate holiday date inserted breaking DB unique index. |
| `SET-003` | Booking Wizard Availability Sync | Critical | Clinic settings modified | 1. Update closing time to 17:00 and register holiday.<br>2. Check `/book` wizard availability. | Availability API automatically uses updated settings and marks holiday dates as closed without code changes. | Timezone offset boundary (UTC vs PKT). | Public booking wizard shows stale or out-of-bounds slots. |
| `SET-004` | RBAC Role Privilege Guard | Critical | User logged in as RECEPTIONIST or DOCTOR | 1. Send `POST /api/admin/services` or `PATCH /api/admin/clinic-settings` using non-admin token. | Request rejected with `HTTP 403 Forbidden` JSON error payload. | Direct URL access to `/admin/settings`. | Non-admin staff modifies clinic operating hours or deletes services. |
| `DOC-001` | Doctor List, Search & Filter | High | Admin logged in | 1. Navigate to `/admin/doctors`.<br>2. Search by name or specialty.<br>3. Filter by role or active status. | Paginated doctors list renders with avatar initials, qualifications, experience, role badges, and active status. | Search matching 0 doctors. | Table fails to load or role filter breaks. |
| `DOC-002` | Create Doctor Profile & Staff Account | Critical | Admin logged in | 1. Click "Add New Doctor".<br>2. Fill Name, Email, Password, Role, Specialty, Qualifications, Bio.<br>3. Save. | `User` account and `DoctorProfile` row created atomically using `bcryptjs` password hashing. AuditLog `DOCTOR_CREATE` recorded. | Password < 8 chars. | Password stored unhashed or profile creation partially fails. |
| `DOC-003` | Duplicate Staff Email Prevention | High | Staff email exists | 1. Attempt to create doctor with existing email. | Backend returns `HTTP 409 Conflict` with message: "A staff account with this email already exists". | Capitalized email variance. | Duplicate email inserted violating `@unique` constraint. |
| `DOC-004` | Doctor Deletion Safeguard | Critical | Doctor assigned to 1+ appointments | 1. Click "Delete Doctor" for doctor with appointments.<br>2. Confirm modal. | Backend returns `HTTP 409 Conflict` instructing admin to use soft deactivation (`isActive = false`). Account preserved. | Doctor with 0 appointments. | Doctor deleted causing orphaned appointments or foreign key crash. |
| `DOC-005` | Doctor Reordering & Bulk Active | Medium | 2+ doctors exist | 1. Click Move Up / Move Down.<br>2. Select multiple doctors and click Enable / Disable Selected. | Doctor display order updated atomically via transaction. Bulk active state updated. AuditLog recorded. | Reordering top item. | Order out of sync across admin views. |
| `GAL-001` | Gallery Showcase List & Category Filter | High | Admin logged in | 1. Navigate to `/admin/gallery`.<br>2. Filter by category ("Cosmetic", "Implants", etc.). | Paginated gallery items list renders with thumbnails, category badges, and Before/After case indicators. | Filtering empty category. | Gallery grid/table fails to render. |
| `GAL-002` | Create Before/After Case & Live Preview | High | Admin logged in | 1. Click "Add Gallery Case".<br>2. Fill Title, Category, Main Image URL, Before Image URL, Alt Text.<br>3. Observe Live Preview card. | Live Preview card renders side-by-side Before/After image comparison. Item published. AuditLog `GALLERY_CREATE` recorded. | Missing Before Image URL (standard image mode). | Form submits invalid image payload. |
| `GAL-003` | Mandatory SEO Alt Text Validation | Critical | Add Gallery Drawer | 1. Submit gallery item with empty Alt Text field. | Inline validation error displayed: "SEO Alt Text must be at least 3 characters for accessibility". Submit blocked. | Alt text with only spaces. | Image saved without alt text degrading WCAG AA compliance. |
| `GAL-004` | Gallery Reordering & Bulk Active | Medium | 2+ gallery items exist | 1. Swap item display order.<br>2. Bulk toggle active state. | Display order updated atomically. Bulk active state toggled. AuditLog recorded. | Reordering single item. | Reorder transaction fails. |
| `GAL-005` | Gallery RBAC Role Privilege Guard | Critical | User logged in as RECEPTIONIST or DOCTOR | 1. Send `POST /api/admin/doctors` or `PATCH /api/admin/gallery` using non-admin token. | Request rejected with `HTTP 403 Forbidden` JSON error payload. | Accessing endpoint via API client. | Non-admin user creates doctor accounts or modifies showcase items. |

---

### Category 7: Database Integrity & Constraints

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DBS-001` | Concurrent Slot Reservation (Race Condition) | Critical | Postgres DB live | 1. Dispatch 2 simultaneous `POST /api/appointments` for exact same `serviceId` and `dateTime`. | Exactly 1 request succeeds (201 Created). 2nd request fails cleanly with HTTP 409 Conflict due to `@@unique([serviceId, dateTime])` DB constraint. | High latency network parallel requests. | Both requests insert duplicate appointments for same time slot. |
| `DBS-002` | Atomic Sequence Generation | High | `AppointmentSequence` table | 1. Generate 5 appointments concurrently. | `AppointmentSequence` uses `INSERT...ON CONFLICT DO UPDATE` atomically. Sequences increments sequentially without duplicates. | Year change boundary (Dec 31 -> Jan 1). | Sequence resets or generates duplicate sequence numbers. |
| `DBS-003` | AuditLog Foreign Key SetNull | Medium | AuditLog entry exists for User | 1. Delete a User record. | User deleted; related `AuditLog` `userId` set to `NULL` (`onDelete: SetNull`), preserving audit trail history. | Deleting user with 10,000 audit logs. | Cascade delete wipes compliance audit trail. |

---

### Category 8: Backend API Suite

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `API-001` | `GET /api/appointments/availability` | High | ClinicSettings seeded | 1. Call endpoint with `date=YYYY-MM-DD` and `serviceSlug=family-dentistry`. | Returns 200 OK with `slots` array containing valid formatted times, `available` boolean, and `reason`. | Requesting date 1 year in advance. | Endpoint throws 500 on missing or invalid date format. |
| `API-002` | `POST /api/appointments` Validation | High | Backend live | 1. Send malformed JSON body.<br>2. Send missing `serviceId`. | Returns HTTP 400 Bad Request with Zod error details. | Empty request body `{}`. | Unhandled exception results in HTTP 500 error. |
| `API-003` | `POST /api/admin/login` Rate Limiter | Critical | Backend live | 1. Dispatch > 5 login requests within 15 min from same IP. | Returns HTTP 429 Too Many Requests with `Retry-After` header. | IPv6 address formats. | Rate limiter fails allowing infinite login attempts. |

---

### Category 9: Security & Vulnerabilities

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC-001` | Cross-Site Scripting (XSS) Prevention | Critical | Booking & Contact forms | 1. Input `<script>alert('XSS')</script>` in patient name, notes, contact message. | Input is sanitized/escaped by React JSX rendering. Script never executes in DOM. | Vector `<img src=x onerror=alert(1)>`. | Script executes in DOM or Admin view. |
| `SEC-002` | SQL Injection Security | Critical | API endpoints | 1. Pass `' OR '1'='1` in email and search fields. | Prisma ORM uses parameterized queries. Input treated as literal string. No data leak. | Complex UNION SELECT injection vectors. | Unescaped SQL query executes. |
| `SEC-003` | JWT Signature Tampering | Critical | Active JWT | 1. Modify JWT payload header/role from `RECEPTIONIST` to `ADMIN` without valid secret. | `jose` `jwtVerify` fails signature check. Request rejected with 401 Unauthorized. | Using `alg: "none"` signature bypass attempt. | Modified JWT accepted by backend. |
| `SEC-004` | Production Secret Requirement | Critical | `NODE_ENV=production` | 1. Unset `JWT_SECRET` in environment.<br>2. Start application. | `getJwtSecretKey()` throws explicit security runtime exception. Server refuses unsecure start. | Dev mode (`NODE_ENV=development`). | Server starts in production with insecure default secret. |

---

### Category 10: Performance & Core Web Vitals

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Target Metric | Failure Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PRF-001` | Homepage LCP & Performance | High | Production build | 1. Run Lighthouse audit on `/`. | Page load is optimized, WebP images used, font preloaded. | LCP < 1.8s | LCP > 2.5s |
| `PRF-002` | Booking Wizard Cumulative Layout Shift (CLS) | Medium | Step navigation | 1. Navigate between steps 1 -> 2 -> 3. | Layout remains stable, no layout jumps or layout shifts during loading. | CLS < 0.05 | CLS > 0.1 |
| `PRF-003` | Availability API Response Latency | High | DB indexed | 1. Measure response time of `GET /api/appointments/availability`. | Query resolves quickly using indexes. | Response < 150ms | Response > 500ms |

---

### Category 11: Accessibility (WCAG 2.1 AA)

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Standard | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ACC-001` | Keyboard Navigation & Focus Ring | High | Public pages | 1. Navigate page using `Tab` and `Shift+Tab`. | Visible focus indicators on all interactive buttons, links, inputs. Logical focus order. | WCAG 2.1 AA 2.4.7 | Focus trap or invisible focus indicator. |
| `ACC-002` | Form Labeling & Error ARIA | High | Login & Booking forms | 1. Inspect form elements.<br>2. Trigger validation errors. | All inputs have associated `<label>` elements. Error alerts use `role="alert"` and `aria-live="polite"`. | WCAG 2.1 AA 3.3.1 | Screen reader fails to announce validation errors. |
| `ACC-003` | Color Contrast Compliance | High | All themes | 1. Audit text against background colors using WCAG contrast tool. | Text contrast ratio meets or exceeds 4.5:1 for normal text and 3:1 for large text. | WCAG 2.1 AA 1.4.3 | Text unreadable for low-vision users. |

---

### Category 12: SEO & Structured Data

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Validation Tool | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEO-001` | JSON-LD Structured Data | High | Homepage loaded | 1. Inspect `<head>` for `<script type="application/ld+json">`. | Valid `DentalClinic` and `LocalBusiness` JSON-LD schema with address, phone, opening hours. | Google Rich Results Test | Schema errors or missing location properties. |
| `SEO-002` | Metadata & Canonical Tags | Medium | All pages | 1. Check `<title>`, `<meta name="description">`, `<link rel="canonical">`. | Unique, descriptive titles, descriptions, and valid canonical URLs matching routing. | Search Console / Lighthouse | Duplicate titles or missing canonical links. |
| `SEO-003` | Robots.txt & Sitemap.xml | High | Public routes | 1. Request `/robots.txt` and `/sitemap.xml`. | `robots.txt` disallows `/api/`, `sitemap.xml` returns 200 OK listing all public URLs. | XML Validator | 404 on sitemap or API routes indexed. |

---

### Category 13: Cross-Browser Compatibility Matrix

| Browser | OS | Devices Tested | Key Verification Focus | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Google Chrome (Latest)** | Windows / macOS | Desktop (1920x1080) | Full booking flow, CSS animations, ARIA live alerts | Supported |
| **Mozilla Firefox (Latest)** | Windows / Linux | Desktop (1536x864) | Form styling, date picker rendering, cookies | Supported |
| **Apple Safari (Latest)** | macOS / iOS | Mac & iPad | Glassmorphism rendering, Flexbox layout, HttpOnly cookies | Supported |
| **Microsoft Edge (Latest)** | Windows | Desktop (1440x900) | Chromium rendering, performance, keyboard focus | Supported |
| **Mobile Chrome** | Android | Mobile (375x812) | Touch targets (>= 44px), mobile hamburger menu, wizard step responsiveness | Supported |
| **Mobile Safari** | iOS (iPhone) | Mobile (390x844) | iOS viewport height (`100dvh`), sticky CTA, virtual keyboard layout | Supported |

---

### Category 14: Responsive Viewport Breakpoints

| Breakpoint | Viewport Width | Target Devices | Layout Expectations |
| :--- | :--- | :--- | :--- |
| **Mobile Small** | `320px` - `374px` | iPhone SE, older Androids | Single column layout, full-width buttons, no horizontal scroll |
| **Mobile Standard** | `375px` - `767px` | iPhone 14/15, Galaxy S23 | Touch-friendly service cards, collapsible nav menu |
| **Tablet Portrait** | `768px` - `1023px` | iPad, Android Tablets | 2-column service grid, visible tablet navigation |
| **Desktop / Laptop** | `1024px` - `1439px` | Laptops, Standard Monitors | Full header navigation, multi-column grid layouts |
| **Ultra-Wide** | `>= 1440px` | 2K / 4K Monitors | Content centered with max-width container constraints |

---

### Category 15: Resilience & Error Recovery

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Failure Recovery |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ERR-001` | API Service Interruption | Critical | DB or server down | 1. Attempt appointment booking during DB outage. | Clean error UI displayed: "Server temporarily unavailable. Please try again or call the clinic." | System recovers automatically when DB reconnects without corrupting state. |
| `ERR-002` | Unexpected Client Crash Recovery | High | Wizard active | 1. Force close tab on Step 3.<br>2. Reopen browser and navigate to `/book`. | `sessionStorage` restores user selections so patient doesn't lose progress. | User can clear form and start over if desired. |

---

### Category 16: Contact Messages Inbox â€” Milestone 6.5 (Frozen Spec v1.0, 2026-07-31)

Covers `/admin/contact`, `lib/messages/*`, and `/api/admin/messages/*` per Frozen Specification v1.0 (Phases Aâ€“C, E).

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `INB-001` | Inbox List, Pagination & Unread Count | Critical | 25+ seeded messages (mix of read/unread) | 1. Navigate to `/admin/contact`.<br>2. Observe the unread count banner on the inbox page and the `unreadMessages` stat on the `/admin` dashboard.<br>3. Page through the list. | Server-side pagination renders first page; `unreadCount` banner and dashboard `unreadMessages` stat reflect the seeded unread count; navigation preserves filters. | Page > total pages. | List renders client-side by scanning all rows or unread count is stale. |
| `INB-002` | Search, Filter & Sort (Server-side) | High | Seeded messages with varied names/statuses | 1. Search by sender name/email.<br>2. Filter by `isRead`, assignee, and a date range.<br>3. Toggle sort (sender name / received). | Search, filters, and sorting execute via query params against the DB; date range is interpreted as a PKT calendar day (UTC bounds offset by +5h) so early-PKT rows are included; results accurate and stable across navigation. | Empty search result set; a message created at PKT 00:00â€“04:59. | Filtering by scanning rows client-side or sort resets on page change. |
| `INB-003` | Read Message & Mark as Read | Critical | Unread message selected | 1. Click a message to open the drawer (read-only view).<br>2. Click "Mark Read" in the drawer. | Opening a message does NOT auto-mark it read; an explicit "Mark Read" triggers the `PATCH`; the unread banner count decrements; AuditLog `CONTACT_MESSAGE_READ` recorded atomically. | Message already read. | Badge count drifts or audit row missing. |
| `INB-004` | Optimistic Concurrency Control (OCC) | High | Message opened in two tabs | 1. Mutate message in tab A.<br>2. Submit stale `expectedUpdatedAt` mutation from tab B. | Tab B receives `HTTP 409 Conflict`; no partial write; UI surfaces "Contact message has been modified by another user" with a "Reload message" button that re-fetches the current version. | Tab left open overnight. | Stale client silently overwrites newer state. |
| `INB-005` | Assign Message to Staff | High | 2+ staff accounts exist | 1. Open message.<br>2. Assign to a staff member. | Assignment persisted via `assignedToId`; AuditLog `CONTACT_MESSAGE_ASSIGN` recorded atomically; staff filter works. | Re-assigning to same staff. | Assignment missing audit trail. |
| `INB-006` | Reply Tracking & Replied Status | High | Message assigned to admin | 1. Mark message as replied via action button. | `repliedAt` set, status chip updates, badge reflects replied state; AuditLog `CONTACT_MESSAGE_REPLIED` recorded. | Replying to message with no assigned staff. | Status chip out of sync with DB. |
| `INB-007` | Delete Message with Confirm & Audit | Critical | Message exists | 1. Click delete.<br>2. Confirm in `AdminConfirmDialog`. | Confirmation dialog required; message hard-deleted; AuditLog `CONTACT_MESSAGE_DELETE` recorded atomically; row gone from list and stats. | Delete without confirm (API call). | Message deleted without audit trail or without confirmation. |
| `INB-008` | Bulk Actions (Mark Read / Unread / Delete) | Medium | 3+ messages selected | 1. Select multiple messages.<br>2. Apply bulk mark-read / mark-unread / delete. | Bulk bar appears only with selection; each bulk operation writes one `AuditLog` row atomically inside the transaction; bulk ops are OCC-exempt by design (Milestone 6.2 precedent). | Selection cleared by page change. | Partial application with silent failures. |
| `INB-009` | Filter-Aware CSV Export | High | Active filters set | 1. Set status filter + search.<br>2. Click "Export CSV". | CSV contains only rows matching active filters; cells are escaped against CSV formula injection (`=`, `+`, `-`, `@` prefixes); download triggers with proper filename. | Export with zero matching rows. | Export contains rows outside active filters or formula-injection payloads. |
| `INB-010` | RBAC Role Guard (403) | Critical | RECEPTIONIST + DOCTOR users | 1. RECEPTIONIST calls read/mark-read endpoints.<br>2. RECEPTIONIST or DOCTOR calls assign/reply/delete/export endpoints. | Read/mark-read allowed for ADMIN + RECEPTIONIST; assign/reply/delete/export rejected with `HTTP 403 Forbidden` for non-ADMIN. | Direct URL access to `/admin/contact`. | Lower-role user mutates or exports messages. |
| `INB-011` | Empty & Error States + Accessibility | Medium | No messages / failed fetch | 1. Open inbox with zero messages.<br>2. Force API failure. | `AdminEmptyState` renders for zero results; `AdminLoadingState` during fetch; errors use `role="alert"`; drawer traps keyboard focus and closes on ESC; sortable headers expose `aria-sort`. | Slow network during fetch. | No loading/empty/error feedback or focus trap. |
| `INB-012` | Public Contact Form Submission | Critical | Public site form | 1. Open `/contact`.<br>2. Submit a valid message. | Form POSTs to `/api/contact`; success state shown; row appears in the inbox; optional phone normalized to canonical `03XX-XXXXXXX`; 3rd+ submission within an hour returns `HTTP 429`. | Invalid phone format; rate-limit exhaustion. | Form button dead (no POST), invalid phone stored raw, or rate limit bypassed via spoofable headers. |

---

### Category 17: Audit Log Viewer â€” Milestone 6.5 (Frozen Spec v1.0, 2026-07-31)

Covers `/admin/audit-logs`, `lib/audit/*`, and `/api/admin/audit-logs/*` per Frozen Specification v1.0 (Phases Aâ€“D).

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `AUD-001` | Audit Log List, Pagination & Filtering | Critical | 20+ seeded `AuditLog` rows across action types | 1. Navigate to `/admin/audit-logs`.<br>2. Page through results. | Server-side pagination renders first page; filters (action type, user, date range) operate against the DB; sort stable. | Page > total pages. | Client-side scanning or pagination that breaks filters. |
| `AUD-002` | Action Type & User Filter | High | Logs from login, booking, services, doctors, gallery, messages | 1. Filter by `LOGIN_SUCCESS`.<br>2. Filter by specific user. | Filtering returns only matching rows via query params; counts reflect filtered dataset. | Filter for an action with no rows. | Filter drop-down omits Milestone 6.5 actions (`CONTACT_MESSAGE_READ/ASSIGN/REPLIED/DELETE`). |
| `AUD-003` | PII Redaction (Minimum Data) | Critical | Logs contain message metadata | 1. Inspect returned JSON and rendered rows. | No message body, phone number, or password hash ever returned or rendered â€” only identifiers and action metadata. | Log for a deleted message. | Message bodies or hashes exposed to the admin UI or API response. |
| `AUD-004` | Immutability (Read-only Viewer) | Critical | Authenticated ADMIN | 1. Attempt `POST`/`PATCH`/`DELETE` against `/api/admin/audit-logs/*`. | No mutation endpoints exist; all non-GET requests return 405/404. `AuditLog` remains append-only. | Direct API client mutation attempt. | Viewer accidentally exposes a mutation route. |
| `AUD-005` | RBAC Role Guard (403) | Critical | RECEPTIONIST + DOCTOR users | 1. Call `GET /api/admin/audit-logs` or visit `/admin/audit-logs` with non-ADMIN role. | Rejected with `HTTP 403 Forbidden` (no information leakage about existence). | Direct URL access. | Non-admin views the audit trail. |
| `AUD-006` | Filter-Aware CSV Export | High | Active filters set | 1. Set action/date filters.<br>2. Click "Export CSV". | CSV contains only rows matching active filters; safe column escaping; proper download filename. | Export with zero rows. | Export leaks rows outside filters or breaks CSV formatting. |
| `AUD-007` | Date Range Filter & PKT Rendering | High | Logs spanning multiple days | 1. Set from/to date range.<br>2. Inspect timestamps. | Only logs within the range (interpreted as PKT calendar days server-side) returned; timestamps render in PKT (`Asia/Karachi`) client-side, stored in UTC. | Year-boundary range; a log created at PKT 00:00â€“04:59. | Timezone mismatch shifts day boundaries in the UI or drops early-PKT records. |
| `AUD-008` | Empty, Loading & Error States | Medium | No logs match / fetch fails | 1. Apply filter with no matches.<br>2. Force API failure. | `AdminEmptyState` for zero results; `AdminLoadingState` during fetch; errors announced via `role="alert"`. | Slow network. | Blank table or silent failure. |
| `AUD-009` | UI Role-Gating (Export Control) | Medium | Non-admin staff on audit page | 1. Log in as RECEPTIONIST or DOCTOR.<br>2. Visit `/admin/audit-logs`. | API returns `HTTP 403`; the "Export CSV" control is hidden in the UI (not merely server-denied), and the sidebar omits the Audit Logs link for non-ADMIN roles. | Direct URL access. | Non-admin sees or can trigger the export control. |

---

### Category 18: Public Content Integration â€” Milestone 6.6 (Frozen Spec v1.0, 2026-07-31)

Covers `/services`, `/doctors`, `/gallery`, home services preview, `GET /api/services`, and the public content layer per Milestone 6.6 Frozen Specification v1.0 (DEC-029).

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PUB-CNT-001` | Services page live data | Critical | Admin creates service | 1. Admin creates service in `/admin/services`.<br>2. Visit `/services`. | New service appears; admin deactivation (`isActive=false`) removes it within the revalidation window (tag invalidation). | Revalidation delay vs full TTL. | Static array still shown or stale data persists past TTL. |
| `PUB-CNT-002` | Doctors page live data | Critical | Admin adds 2nd active doctor | 1. Admin adds doctor in `/admin/doctors`.<br>2. Visit `/doctors`. | Both render; deactivated doctor hidden; no `passwordHash`/`email` in page source or API. | Exactly 1 doctor (placeholder text retained). | Doctor list stale or sensitive fields leaked. |
| `PUB-CNT-003` | Gallery live data + filter | High | Admin publishes gallery item in "Cosmetic" | 1. Admin publishes item in `/admin/gallery`.<br>2. Visit `/gallery`. | Item renders; filter buttons update grid; `aria-pressed` toggles; no page reload (client-side filter of prop array). | Before/After case rendering. | Gallery grid fails to render or filter is broken. |
| `PUB-CNT-004` | Home services preview | High | Active services exist | 1. Visit `/` with active services. | Preview shows live services (fetch `GET /api/services`); skeleton â†’ content; error state on API failure with retry. | API down / empty services. | Preview stays stuck on skeleton or empty. |
| `PUB-CNT-005` | API DTO whitelist | Critical | `GET /api/services` | 1. `curl /api/services` + field diff. | Only `slug,name,description,duration,price,displayOrder,image` returned; no ids/secrets/timestamps. | â€” | API leaks internal fields. |
| `PUB-CNT-006` | API cache headers | High | `GET /api/services` | 1. `curl -I /api/services`. | `Cache-Control: public, s-maxage=300, stale-while-revalidate=60`. | Header absent. | No caching or wrong TTL. |
| `PUB-CNT-007` | Cache invalidation | Critical | Admin session + public page | 1. Edit service in admin.<br>2. Immediately refetch `/services` + API. | Tag invalidation reflects the change without waiting full TTL. | Multiple rapid edits. | Stale content persists. |
| `PUB-CNT-008` | Empty states | High | No active services/doctors/gallery | 1. Deactivate all services/doctors/gallery. | `role="status"` empty state renders on each page; no crash. | Mixed active/inactive. | Blank page or crash. |
| `PUB-CNT-009` | Metadata + JSON-LD | High | Public pages | 1. Inspect head of `/services`, `/doctors`, `/gallery`. | Canonical, OG, Twitter present; JSON-LD valid (Rich Results) on `/services` + `/doctors`; gallery has metadata, no JSON-LD. | â€” | Missing/invalid structured data. |
| `PUB-CNT-010` | Root JSON-LD correctness | High | `/` | 1. Inspect `/` head. | Address = Near KM Boys & Girls Hostel, Retti Gun Road, Lahore; telephone `+923036400032`. | â€” | Wrong address/phone in structured data. |
| `PUB-CNT-011` | Keyboard nav & a11y | High | Gallery page | 1. Tab through gallery buttons/filters. | All focusable; visible focus ring; `aria-pressed` announced; no dead `<a href="#">` (cards are `<button>`). | â€” | Focus trap or non-semantic controls. |
| `PUB-CNT-012` | Image optimization / CLS | High | Lighthouse on `/`, `/services`, `/gallery` | 1. Run Lighthouse. | No `<img>` elements anywhere (all `next/image`); LCP < 1.8s; CLS < 0.05; alt text non-empty. | Remote host not in `remotePatterns`. | CLS from images or raw `<img>` remains. |
| `PUB-CNT-013` | Image URL policy | Medium | Admin mutation | 1. Seed malicious `javascript:`/`http://` image URL. | Public page omits/nulls it (`resolvePublicImageUrl`); admin validator rejects on write (`https`/`/images/` only). | Protocol-relative `//` URL. | Malicious URL rendered or stored. |

---

## 3. Specialized Testing Suites

### A. Smoke Test Suite (Execution Time: < 2 Minutes)
Designed for fast CI/CD pipeline execution on every pull request.
1. `PUB-001`: Homepage loads with 200 OK.
2. `BOK-001`: Complete booking wizard happy path.
3. `CNT-001`: Valid contact message submission.
4. `ATH-001`: Admin login with valid credentials.
5. `AUT-001`: Unauthenticated redirect from `/admin` to `/admin/login`.
6. `SEO-003`: `/sitemap.xml` and `/robots.txt` return 200 OK.

### B. Regression Test Suite (Execution Time: ~ 10 Minutes)
Executed prior to staging and production deployments.
- Includes all scenarios from Categories 1 through 19 across implemented features (including Milestone 6.7 Public Booking Experience).

### C. User Acceptance Testing (UAT) Plan
Target Audience: Clinic Admin & Staff
- Scenario 1: Patient discovers clinic on mobile phone, reviews services, and books an appointment.
- Scenario 2: Admin staff logs into portal securely using staff credentials.
- Scenario 3: Patient sends an urgent query via contact form and receives immediate confirmation.

---

## 4. Production & Operational Checklists

### 1. Production Readiness Checklist
- `[ ]` Environment variable `JWT_SECRET` configured securely in production host (Vercel / Railway).
- `[ ]` Upstash Redis rate limiter environment variables (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) verified.
- `[ ]` Database migrations applied (`npx prisma migrate deploy`).
- `[ ]` SSL / HTTPS certificates active and enforced across all domain routes.
- `[ ]` Security headers configured (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`).

### 2. Client Acceptance Checklist
- `[ ]` Clinic business hours, phone number, address, and Google Maps links verified with clinic owner.
- `[ ]` Dental services list, descriptions, and durations match clinic service offerings.
- `[ ]` Booking wizard flow tested and accepted by clinic staff.

### 3. Deployment Verification Checklist
- `[ ]` Execute Smoke Test Suite post-deployment.
- `[ ]` Verify `/sitemap.xml` is accessible by search engine crawlers.
- `[ ]` Test admin login on production domain.

### 4. Post-Deployment Monitoring Checklist
- `[ ]` Monitor HTTP status codes (alert if 5xx errors > 0.1%).
- `[ ]` Monitor `AuditLog` for unusual spike in `LOGIN_FAILURE` attempts.
- `[ ]` Monitor API response latencies for `/api/appointments/availability`.

---

### Category 19: Public Booking Experience — Milestone 6.7 (Frozen Spec v1.0, 2026-07-31)

Covers /book, /api/clinic-info, GET /api/appointments/availability, and the public booking wizard per Milestone 6.7.

| Test ID | Feature Area | Priority | Preconditions | Test Steps | Expected Result | Edge Cases | Failure Scenario |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PUB-BKG-001 | Clinic Info Endpoint Load | Critical | ClinicSettings seeded | 1. Call GET /api/clinic-info. | Returns 200 OK with { success: true, data: { openTime, closeTime, slotDuration, workingDays, holidays } }. No PII, no timestamps, no Prisma types in response. | Empty clinic settings (all fields default). | Endpoint returns 500 or leaks internal fields. |
| PUB-BKG-002 | Clinic Info DTO Whitelist | Critical | GET /api/clinic-info | 1. Inspect response JSON keys. | Only openTime, closeTime, slotDuration, workingDays, holidays present. No id, createdAt, updatedAt, passwordHash, email, 
ole. | — | Internal fields leaked to public API. |
| PUB-BKG-003 | Clinic Info Cache Headers | High | GET /api/clinic-info | 1. curl -I /api/clinic-info. | Cache-Control: public, s-maxage=300, stale-while-revalidate=60. | Header absent or wrong values. | No caching or wrong TTL. |
| PUB-BKG-004 | Availability Cache Headers | High | GET /api/appointments/availability | 1. curl -I /api/appointments/availability?date=2026-08-15&serviceSlug=family-dentistry. | Cache-Control: public, s-maxage=60, stale-while-revalidate=30. | Header absent. | No caching or wrong TTL for availability. |
| PUB-BKG-005 | Availability Cache Invalidation After Booking | Critical | Active booking + admin access | 1. Book an appointment for a specific slot. 2. Immediately call GET /api/appointments/availability for the same date/service. | The booked slot is no longer available (cache invalidated via 
evalidateTag). | Booking just happened, cache still warm. | Stale availability shows the slot as still bookable after a successful booking. |
| PUB-BKG-006 | Booking Recovery — Slot Unavailable (409) | Critical | Slot just booked by another user | 1. Select a slot and proceed to review. 2. Submit booking. | Error mapped to friendly message: " This slot is no longer available. Please choose another time.\ Wizard auto-navigates back to Date & Time step. | Rapid double-submit. | Raw 409 error shown to user or app crashes. |
| PUB-BKG-007 | Booking Recovery — Validation Error (422) | High | Invalid patient data | 1. Submit booking with invalid email or missing name. | Friendly validation error displayed inline. No raw server error. | Special characters in name field. | Raw Zod error or 500 shown to user. |
| PUB-BKG-008 | Booking Recovery — Rate Limited (429) | High | 5+ bookings from same IP within 1 hour | 1. Submit 6th booking within the rate limit window. | Error message: \Too many requests. Please wait a moment and try again.\ Retry button works. | Shared corporate NAT IP. | Rate limit bypassed or raw 429 shown. |
| PUB-BKG-009 | Success Screen — Copy Appointment Number | High | Booking completed | 1. Complete booking. 2. Click \Copy Appointment Number\ button. 3. Verify clipboard contains the appointment number. | Clipboard populated with appointment number (e.g., ADS-2026-0001). Button text changes to \Copied\ temporarily. | Clipboard API unavailable (private browsing). | Copy button does nothing or throws error. |
| PUB-BKG-010 | Success Screen — Clinic Info Display | High | Booking completed | 1. Complete booking. 2. Inspect success screen. | Clinic phone, address, and email displayed using shared constants (CLINIC_PHONE_DISPLAY, CLINIC_ADDRESS, CLINIC_EMAIL). No hardcoded values in the component. | Clinic settings updated in DB. | Hardcoded phone/address shown instead of live values. |
| PUB-BKG-011 | Wizard Focus Management | High | Step transition | 1. Complete Step 1 (Service). 2. Click Next. 3. Observe focus. | Focus moves to the heading of Step 2 (Date & Time). Repeat for all step transitions. | Step transition triggered by browser back/forward. | Focus remains on previous step or is lost. |
| PUB-BKG-012 | Wizard Timezone-Safe Display | High | Booking wizard | 1. Select a date and time slot. 2. Inspect the displayed time. | Time displayed in PKT (UTC+5). ISO offset in API request uses PKT_OFFSET_HOURS from @utils/datetime. | Booking at PKT midnight boundary. | Time displayed in UTC or wrong timezone offset. |
| PUB-BKG-013 | Deep Link Service Pre-selection | High | Service slug exists | 1. Navigate to /book?service=family-dentistry. | Step 1 auto-pre-selects \Family Dentistry\ card. | Invalid slug (/book?service=invalid). | Page crashes or blocks user from selecting a valid service. |
| PUB-BKG-014 | Clinic Holiday Exclusion | High | Holidays exist in ClinicSettings | 1. Select a holiday date in the calendar. 2. Observe available slots. | No slots shown for the holiday date. Holiday is excluded from availability. | Holiday on a weekend (already non-working). | Holiday date shows as available. |
| PUB-BKG-015 | Public Booking — No Raw Server Errors | Critical | Booking wizard | 1. Trigger every error scenario (409, 422, 429, network failure). 2. Inspect error messages. | All errors show user-friendly messages. No raw server error text, stack traces, or internal error codes visible. | Unhandled error type. | Raw server error or stack trace exposed in the wizard UI. |
