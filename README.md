# Anas Dental Services — Complete Project Documentation

> **🔗 Live Demo:** [https://dental-clinic-service-beta.vercel.app](https://dental-clinic-service-beta.vercel.app)
> **🏥 Health Check:** `https://dental-clinic-service-beta.vercel.app/api/health`

---

## 📸 Screenshots

> Live screenshots can be captured from the [production deployment](https://dental-clinic-service-beta.vercel.app).

| Area                   | Description                                                 |
| ---------------------- | ----------------------------------------------------------- |
| **Home**               | Hero, services preview, clinic info                         |
| **Booking Wizard**     | Multi-step service → date/time → patient → review → success |
| **Admin Dashboard**    | Live appointment/service/message stats                      |
| **Admin Appointments** | Filterable, sortable, paginated table + detail drawer       |

_Note: Add static screenshots to this section before publishing a public release._

---

## 📋 Project Overview

**Anas Dental Services** ek **premium dental clinic management system** hai jo Lahore, Pakistan mein located ek dental clinic ke liye banaya gaya hai. Ye ek **full-stack Next.js 15 application** hai jo patients, doctors, admin staff, aur clinic operations ko manage karta hai.

### 🎯 Main Purpose

- **Patient booking system** — Online appointment booking with multi-step wizard
- **Admin portal** — Complete clinic management (appointments, doctors, services, gallery, contact messages, audit logs)
- **Public website** — Clinic info, services showcase, doctor profiles, gallery, contact form
- **Security & compliance** — JWT auth, role-based access, audit logging, rate limiting

---

## 🏗️ Tech Stack

| Layer          | Technology                          |
| -------------- | ----------------------------------- |
| **Framework**  | Next.js 15 (App Router, React 18)   |
| **Language**   | TypeScript (strict mode)            |
| **Database**   | PostgreSQL (Supabase) + Prisma ORM  |
| **Auth**       | JWT (HS256) with HttpOnly cookies   |
| **Styling**    | Tailwind CSS + custom design system |
| **Forms**      | React Hook Form + Zod validation    |
| **Animations** | Framer Motion                       |
| **Icons**      | Lucide React                        |
| **Deployment** | Vercel (recommended)                |

---

## 📁 Project Structure

```
anas-dental-services/
├── app/                          # Next.js App Router pages
│   ├── (public)/                 # Public routes
│   │   ├── page.tsx              # Home page
│   │   ├── about/page.tsx        # About clinic
│   │   ├── book/page.tsx         # Booking wizard
│   │   ├── contact/page.tsx      # Contact form
│   │   ├── doctors/page.tsx      # Doctors listing
│   │   ├── gallery/page.tsx      # Before/After gallery
│   │   └── services/page.tsx     # Services listing
│   ├── admin/                    # Admin portal (protected)
│   │   ├── page.tsx              # Dashboard
│   │   ├── appointments/         # Appointment management
│   │   ├── audit-logs/           # Security audit viewer
│   │   ├── contact/              # Contact messages inbox
│   │   ├── doctors/              # Doctor CRUD
│   │   ├── gallery/              # Gallery CRUD
│   │   ├── services/             # Service CRUD
│   │   ├── settings/             # Clinic hours, holidays
│   │   └── login/page.tsx        # Admin login
│   ├── api/                      # API routes
│   │   ├── admin/                # Admin APIs
│   │   ├── appointments/         # Booking APIs
│   │   ├── contact/              # Contact form API
│   │   └── health/               # Health check
│   ├── layout.tsx                # Root layout + skip link
│   ├── globals.css               # Global styles + CSS variables
│   └── middleware.ts             # Auth protection (Node.js runtime)
├── components/                   # Reusable components
│   ├── ui/                       # Base UI components (Button, Card, Input, etc.)
│   ├── wizard/                   # Booking wizard steps
│   ├── admin/                    # Admin-specific components
│   └── public/                   # Public-facing components
├── lib/                          # Business logic & utilities
│   ├── auth/                     # JWT auth, session, controllers
│   ├── appointments/             # Appointment services
│   ├── prisma.ts                 # Prisma singleton
│   └── middleware/               # Rate limiting, error handling
├── prisma/                       # Database schema & migrations
│   ├── schema.prisma             # Prisma schema
│   └── seed.ts                   # Database seeding
├── sections/                     # Page sections (Home page)
├── types/                        # TypeScript definitions
├── constants/                    # App constants
├── utils/                        # Utility functions
└── public/                       # Static assets
```

---

## 🗄️ Database Schema (Prisma)

### Main Models

| Model                        | Description                                                    |
| ---------------------------- | -------------------------------------------------------------- |
| **User**                     | Admin/Staff authentication (ADMIN, DOCTOR, RECEPTIONIST roles) |
| **DoctorProfile**            | Doctor display info (specialty, bio, image, qualifications)    |
| **DentalService**            | Clinic services (name, description, duration, price, image)    |
| **Appointment**              | Patient bookings (status, dateTime, service, patient info)     |
| **AppointmentStatusHistory** | Immutable audit trail for status changes                       |
| **ContactMessage**           | Public contact form submissions                                |
| **AuditLog**                 | Security events (login, logout, all admin actions)             |
| **ClinicSettings**           | Singleton: hours, slot duration, working days                  |
| **ClinicHoliday**            | Closed dates (Eid, holidays)                                   |
| **GalleryItem**              | Before/After treatment images with categories                  |
| **AppointmentSequence**      | Atomic per-year appointment number counter                     |

### Key Features

- **Soft deletes** via `isActive` flags
- **Optimistic Concurrency Control** (OCC) on single-row mutations
- **Transactional audit logging** — every mutation writes AuditLog
- **PII redaction** in audit logs (no passwords, phones, messages)
- **CSV export** with formula-injection protection

---

## 🔐 Authentication & Authorization

### JWT Implementation

- **Algorithm**: HS256 with 32+ char secret
- **Claims**: `iss` (anas-dental-services-admin), `aud` (same), `exp` (1 hour)
- **Storage**: HttpOnly, Secure, SameSite=Lax cookies
- **Rotation**: Manual via `JWT_SECRET` env var

### Role-Based Access Control (RBAC)

| Role             | Permissions                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| **ADMIN**        | Full access: all CRUD, audit logs, settings, export, user management                                          |
| **RECEPTIONIST** | Appointments (read/assign/status), Contact messages (read/assign/reply), Services/Doctors/Gallery (read only) |
| **DOCTOR**       | Own profile, assigned appointments (read only)                                                                |

### Protected Routes

- **Middleware** protects `/admin/*` and `/api/admin/*`
- **API routes** use `requireRole()` guard with DB `isActive` re-check
- **Login rate limiting**: 5 attempts / 15 min per IP

---

## 📝 Booking Wizard (Multi-Step)

**5 Steps:**

1. **Service Selection** — Choose dental service from active services
2. **Date & Time** — Calendar + time slots (fetches availability via API)
3. **Patient Details** — Name, email, phone (normalized to `03XX-XXXXXXX`), notes
4. **Review & Confirm** — Shows all details, PKT timezone handling
5. **Success** — Appointment number, copy to clipboard, clinic contact info

### Technical Details

- **State persistence**: `sessionStorage` (survives page refresh)
- **Timezone**: All dates stored as UTC, displayed as PKT (UTC+5)
- **Double-booking prevention**: DB unique constraint on `(serviceId, dateTime)`
- **OCC**: `expectedUpdatedAt` on confirmation

---

## 🛡️ Security Features

| Feature                      | Implementation                                             |
| ---------------------------- | ---------------------------------------------------------- |
| **JWT Security**             | Issuer/audience validation, 1hr expiry, dev fallback only  |
| **Rate Limiting**            | In-memory (dev) + Upstash Redis (prod)                     |
| **IP Spoofing Protection**   | `x-real-ip` preferred, right-most `x-forwarded-for`        |
| **CSV Injection Protection** | `'` prefix for `=`, `+`, `-`, `@`, tab, CR                 |
| **PII Redaction**            | Audit logs exclude passwords, phones, message bodies       |
| **CSRF Protection**          | SameSite=Lax cookies, POST-only mutations                  |
| **Security Headers**         | HSTS, X-Frame-Options: DENY, CSP-ready, Permissions-Policy |
| **Input Validation**         | Zod schemas on all API routes                              |

---

## ⚙️ Environment Variables

### Required (Production)

| Variable               | Description                                           | Example                                                                                                           |
| ---------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`         | Supabase transaction pooler (port 6543)               | `postgresql://user:pass@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL`           | Supabase direct connection (port 5432) for migrations | `postgresql://user:pass@db.xxx.supabase.co:5432/postgres?connect_timeout=15`                                      |
| `JWT_SECRET`           | 32+ char random string                                | `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`                                  |
| `NEXT_PUBLIC_APP_URL`  | Production URL                                        | `[https://your-project.vercel.app](https://dental-clinic-service-beta.vercel.app/)`                                                                                 |
| `NEXT_PUBLIC_SITE_URL` | Same as above                                         | `[https://your-project.vercel.app](https://dental-clinic-service-beta.vercel.app/)`                                                                                 |
| `ADMIN_EMAIL`          | Initial admin email                                   | `admin@anasdental.com`                                                                                            |
| `ADMIN_NAME`           | Admin display name                                    | `Dr. Anas`                                                                                                        |
| `ADMIN_PASSWORD`       | Strong password for seeding                           | `zenith123@#$`                                                                                             |

### Optional

| Variable                   | Description               |
| -------------------------- | ------------------------- |
| `UPSTASH_REDIS_REST_URL`   | Distributed rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Distributed rate limiting |

---

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub** ✅ Done
2. **Import in Vercel** → Connect repo
3. **Add Environment Variables** (see table above)
4. **Deploy** → Auto-detects Next.js
5. **Post-deploy**: Run `npx prisma migrate deploy` via Vercel CLI or Supabase SQL Editor
6. **Seed**: `npx prisma db seed` (creates admin user)

### Build Commands

```json
{
  "build": "next build",
  "postinstall": "prisma generate",
  "dev": "next dev",
  "start": "next start"
}
```

### Rendering Strategy

| Route                                        | Strategy     | Config                                   |
| -------------------------------------------- | ------------ | ---------------------------------------- |
| `/book`, `/services`, `/doctors`, `/gallery` | ISR (1 hour) | `export const revalidate = 3600`         |
| `/admin`                                     | Dynamic      | `export const dynamic = 'force-dynamic'` |
| `/api/*`                                     | Dynamic      | Default (Node.js runtime)                |
| `/contact`, `/about`                         | Static       | Default                                  |

---

## 🧪 Development

### Prerequisites

- Node.js 18+
- PostgreSQL (local or Supabase)
- pnpm/npm/yarn

### Setup

```bash
# Install dependencies
npm install

# Setup database (local or Supabase)
cp .env.example .env
# Edit .env with your DATABASE_URL, DIRECT_URL, JWT_SECRET

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (creates admin user)
npx prisma db seed

# Start dev server
npm run dev
```

### Useful Commands

```bash
# Type check
npx tsc --noEmit

# Lint
npx eslint .

# Format
npm run format

# Prisma Studio
npx prisma studio

# New migration
npx prisma migrate dev --name migration-name
```

---

## 📊 API Endpoints Summary

### Public

| Method | Endpoint                         | Description                              |
| ------ | -------------------------------- | ---------------------------------------- |
| `POST` | `/api/contact`                   | Submit contact form (rate limited: 3/hr) |
| `POST` | `/api/appointments`              | Create booking (rate limited: 5/hr)      |
| `GET`  | `/api/appointments/availability` | Get time slots for date+service          |
| `GET`  | `/api/services`                  | List active services                     |
| `GET`  | `/api/doctors`                   | List active doctors                      |
| `GET`  | `/api/gallery`                   | List active gallery items                |

### Admin (Protected)

| Method  | Endpoint                              | Description                         |
| ------- | ------------------------------------- | ----------------------------------- |
| `POST`  | `/api/admin/login`                    | Admin login (rate limited: 5/15min) |
| `POST`  | `/api/admin/logout`                   | Logout                              |
| `GET`   | `/api/admin/appointments`             | List with filters, pagination, sort |
| `PATCH` | `/api/admin/appointments/[id]/status` | Change status (OCC)                 |
| `GET`   | `/api/admin/audit-logs`               | List audit logs (ADMIN only)        |
| `GET`   | `/api/admin/contact`                  | Contact messages inbox              |
| `POST`  | `/api/admin/contact/[id]/assign`      | Assign message (OCC)                |
| `GET`   | `/api/admin/*/export`                 | CSV export (ADMIN only)             |

---

## 🎨 Design System

### Colors (Tailwind Config)

```typescript
brand: {
  50: '#edf5fb',  100: '#d8e6f7',  200: '#b7d2ef',
  300: '#88b5e3', 400: '#5e8fd7',  500: '#3f75c5',
  600: '#1e5fa8', 700: '#15487a',  800: '#113859',
  900: '#0d2b44'
}
brandSoft: '#76C7B7'
accent: '#F4A261'
```

### Components

- **Button**: 4 variants (primary, secondary, ghost, outline) × 3 sizes
- **Card**: Consistent rounded-2xl, shadow-soft
- **Input/Textarea**: Floating labels, error states, helper text
- **Modal/Drawer**: Focus trap, Escape close, portal rendering
- **Table**: Sortable headers, pagination, row selection

---

## ♿ Accessibility (WCAG 2.1 AA)

- ✅ Skip to main content link
- ✅ Semantic HTML (main, header, footer, nav, section)
- ✅ ARIA labels on icon-only buttons
- ✅ Focus visible outlines on all interactive elements
- ✅ `aria-live` announcements for wizard steps
- ✅ `aria-sort` on sortable columns
- ✅ Touch targets ≥ 44×44px
- ✅ Color contrast ≥ 4.5:1
- ✅ Form labels + error announcements

---

## 📈 Performance

- **ISR** for public pages (1hr revalidation)
- **next/image** for optimized images (remote patterns configured)
- **Code splitting** via Next.js automatic
- **Prisma connection pooling** via PgBouncer (`connection_limit=1`)
- **Rate limiter cleanup** prevents memory leaks

---

## 🔧 Troubleshooting

| Issue                         | Solution                                                  |
| ----------------------------- | --------------------------------------------------------- |
| `DATABASE_URL not found`      | Add env vars in Vercel → Settings → Environment Variables |
| `Prisma Client outdated`      | Ensure `postinstall: prisma generate` in package.json     |
| `Edge Runtime error`          | Middleware has `export const runtime = 'nodejs'`          |
| `Build fails on static pages` | Local network can't reach Supabase; works on Vercel       |
| `JWT_SECRET too short`        | Must be 32+ chars in production                           |

---

## 📝 License

Private project for Anas Dental Services. All rights reserved.

---

## 👨‍💻 Author

Built for **Anas Dental Services, Lahore** — Premium dental care with modern technology.
by zenith
---

_Last updated: 2026-08-06_
