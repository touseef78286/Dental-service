# Technical Stack

## Overview

The technical stack should support a lightweight, maintainable website for Anas Dental Services, with a clear path from static MVP to a future dynamic site if needed.

## Recommended Stack

### Frontend

- Framework: React, Vue, or static HTML/CSS depending on team preference
- Styling: Tailwind CSS, CSS Modules, or scoped CSS for component consistency
- Build tools: Vite for static sites; Next.js only if server-side rendering or routing benefits are required

### Hosting

- Static hosting: Vercel, Netlify, GitHub Pages, or similar
- Use a CDN-enabled platform for performance and reliability
- Deploy drafts or staging builds for stakeholder review

### Content

- Static content source for MVP: JSON, YAML, or Markdown files
- Use `.ai` documentation as the authoritative product and business source of truth
- Keep site content version-controlled alongside code

### Optional Backend (Future)

- Serverless functions for contact and appointment requests
- Managed backend options: Supabase, Firebase, or a simple Node/Express API
- Database: SQLite for local or small-scale storage; PostgreSQL/MySQL for production-grade workflows

## Tooling and Workflow

- Version control: Git with feature branches and pull requests
- Formatting: Prettier for consistent style
- Linting: ESLint for JavaScript/TypeScript, Stylelint for CSS when needed
- Build validation: local `npm` scripts or comparable tooling
- CI: GitHub Actions or equivalent for build, lint, and preview checks

## Accessibility and Performance Tools

- Use lighthouse or browser-based audits for performance and accessibility checks
- Validate responsiveness on mobile and tablet sizes
- Prefetch and optimize images before deployment

## Development Constraints

- No heavy JavaScript frameworks unless needed.
- Avoid large UI libraries for MVP.
- Keep dependencies minimal and stable.
- Prefer configuration over custom build complexity.

## Future Tooling

- Design collaboration: Figma, Adobe XD, or similar
- Analytics: Google Analytics, Plausible, or a privacy-first analytics provider
- Monitoring: uptime checks and SEO audit tools
- Content management: lightweight headless CMS or Git-based CMS if dynamic content becomes necessary

## Why This Stack

- Fast loading and small deployment footprint
- Easy to maintain for a small dental practice website
- Clear upgrade path from static site to managed content or backend services
- Minimal infrastructure overhead for client handoff
