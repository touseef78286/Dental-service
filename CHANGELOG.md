# Changelog

All notable changes to Anas Dental Services are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-08-06

### Added

- Public website: home, about, services, gallery, doctors, contact, booking pages.
- Multi-step appointment booking wizard with live slot availability (PKT timezone).
- Admin portal: dashboard, appointments, doctors, services, gallery, contact inbox,
  audit logs, analytics, clinic settings, holiday management.
- JWT (HS256) authentication with HttpOnly/Secure/SameSite cookies.
- Role-based access control (ADMIN, DOCTOR, RECEPTIONIST).
- Rate limiting (in-memory dev / Upstash Redis production) on auth + public write APIs.
- Account lockout after 5 failed login attempts (15 minutes).
- Full audit logging with PII redaction.
- CSV exports with formula-injection protection.
- Prisma schema, migrations, and idempotent seed.
- Security headers (HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy).
- SEO: metadata, OpenGraph, Twitter cards, JSON-LD, sitemap, robots.txt.
- WCAG 2.1 AA accessibility (skip links, ARIA, focus states, labels).

### Fixed

- Production build stability on Vercel (Node runtime middleware, Prisma generate hook).
- Duplicated page titles in browser tab title template.
- `ClinicSettings.workingDays` default alignment with schema.

### Security

- Timing-equalized login to prevent user enumeration.
- Generic auth error messages; lockout details only in audit logs.
- No secrets committed; environment variables documented in `.env.example`.
