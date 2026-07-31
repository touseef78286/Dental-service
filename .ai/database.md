# Database and Content Strategy

## Purpose

This document defines how content and data should be modeled, stored, and managed for the Anas Dental Services website. It is designed to support a static MVP and clearly define expansion paths for data-driven features.

## Content Model

Content should be expressed as structured data models that map cleanly to frontend components and future backend storage.

### ClinicProfile

- `name`: string
- `owner`: string
- `email`: string
- `phone`: string
- `address`: string
- `locationNotes`: string
- `hours`: string
- `mission`: string
- `summary`: string

### Service

- `id`: string
- `title`: string
- `description`: string
- `benefits`: string[]
- `icon`: string (icon name or class)
- `category`: string

### Testimonial

- `id`: string
- `quote`: string
- `patientName`: string
- `role`: string (optional)
- `highlight`: string

### ContactInfo

- `phone`: string
- `email`: string
- `address`: string
- `directionsLink`: string
- `businessHours`: string

### PageSection

- `id`: string
- `title`: string
- `subtitle`: string
- `content`: string
- `type`: string
- `ctaText`: string
- `ctaLink`: string

## Storage Strategy

### MVP

- Use static content files such as JSON, YAML, or Markdown with frontmatter.
- Store structured content in the project repository for transparency and easy editing.
- Deploy a static site without a database for public content.

### Future

- Use a managed content service or backend storage for dynamic content and appointment requests.
- Prefer SQLite for small-scale local data or Supabase/PostgreSQL for managed production features.

## Data Models for Future Backend

### AppointmentRequest

- `id`: string
- `name`: string
- `email`: string
- `phone`: string
- `preferredDate`: string
- `message`: string
- `status`: string
- `submittedAt`: string

### ContactMessage

- `id`: string
- `name`: string
- `email`: string
- `subject`: string
- `message`: string
- `receivedAt`: string

## Data Governance

- Keep business and contact details centralized in `client.md` and `memory.md`.
- Copy text should remain in content files, not hardcoded in components.
- Use consistent field names across content and data models.

## Content Ownership

- Anas Dental Services owns the business content.
- The `.ai` folder serves as the canonical project memory and documentation.
- Implementation files should reference `.ai` content definitions as the source of truth.
