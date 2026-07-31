# Project Rules

## Primary Rules

- Do NOT build the website yet.
- Do NOT generate frontend or backend code during initialization.
- Use the `.ai` folder as the permanent source of truth.
- Keep documentation detailed, consistent, and easy for future AI agents to follow.

## Documentation Rules

- Document goals, assumptions, scope, architecture, and schedule clearly.
- Avoid placeholders: every file must contain meaningful content.
- Keep client information accurate and centralized.
- Ensure each document can be used independently and collectively.

## Development Rules

- Separate planning and implementation phases.
- Use progressive enhancement: start with static content and add features later.
- Prioritize maintainability and readability in future code.
- Favor semantic structure and responsive design in future implementation.

## Development Standards

### Folder Structure

- `src/` (future implementation): page and component files
- `public/` or `assets/`: static images and icons
- `content/`: structured markdown or JSON for site content
- `.ai/`: project documentation and rules

### Coding Conventions

- Use consistent naming and formatting.
- Prefer readable, semantic component names.
- Keep styles modular and scoped to components.
- Avoid deeply nested logic and inline styling for core layout.

### Git Workflow

- Use feature branches for new work.
- Make small, focused commits with clear messages.
- Use pull requests and reviews for changes.
- Keep the main branch stable and deployable.

### Naming Conventions

- Use kebab-case or camelCase consistently for files.
- Use descriptive names for content keys and component modules.
- Keep service and page names aligned across documentation and implementation.

### Error Handling Strategy

- Plan for graceful content failures in the UI.
- Show user-friendly messaging for broken or missing data.
- Avoid exposing raw error details to users.
- Log error context server-side for future debugging.

### Logging Strategy

- Use minimal client-side logging for user behavior and page errors only when needed.
- Prefer server-side logs for backend or form submission workflows.
- Keep logs privacy-aware and compliant with client trust expectations.

## Collaboration Rules

- Treat the `.ai` folder as the canonical project record.
- Update documentation with every major decision.
- Keep task and progress tracking current.
- Use issue-style tracking in `tasks.md` and `progress.md` when the project advances.

## Handoff Guidance for AI Agents

- Begin by reading `README.md`, `memory.md`, and `rules.md`.
- Review `decisions.md` before making any major architectural, UI, backend, database, API, or business changes.
- Follow the defined roadmap before implementing code.
- Reference client details in `client.md` for business-specific decisions.
- Use `architecture.md`, `design_system.md`, and `tech_stack.md` to choose implementation patterns.
- Do not infer missing requirements without first verifying with stakeholders.
