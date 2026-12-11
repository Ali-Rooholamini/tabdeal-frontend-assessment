# Project Documentation

This directory is the canonical documentation hub for the frontend project.

Use this file as the entry point. Read the documents relevant to the task instead of loading every document by default.

## Architecture

- [Page Architecture and Data Flow](./architecture/page-architecture.md) — page as orchestrator, `PageContainer` slots and page actions, API ownership, nested routes via `RouterView` props, drawer exceptions, prop-drilling guidance.
- [Project Structure](./architecture/project-structure.md) — stack, build config, `src/` ownership, routing/layouts, and legacy `P*` vs new `Base*` component structure.

## Development

- [Design System](./development/design-system.md) — Tailwind/DaisyUI foundations (colors, typography, breakpoints, base classes) and the catalog of `Base*` / `common/` / legacy `P*` components with status.
- [Figma Design Context](./development/figma.md) — the team's Figma files (the only place their links live), linking designs in tasks, the agents' Figma call budget, and design-to-code rules.
- [Components](./development/components.md) — component contracts, optional props/defaults, and `defineModel`.
- [Composables](./development/composables.md) — reusable reactive behavior and composable contracts.
- [Stores](./development/stores.md) — shared state, store contracts, naming, and API coordination.
- [API and Data Fetching](./development/api-and-data-fetching.md) — **mandatory:** endpoints only in `services/`, consumed only as `.then().catch().finally()` (no `async/await` + `try/catch`); loading, errors, cache, cancellation.
- [JavaScript](./development/javascript.md) — plain-JS conventions and function argument contracts.
- [Vue and Vite](./development/vue-and-vite.md) — SFC conventions, auto-imports, file-based routing/layouts, router guards, env variables, RTL/i18n.
- [Product Analytics (PostHog)](./development/analytics.md) — analytics module, privacy rules (what may never be sent), replay masking markers, and adding a custom event.
- [SVG and Icon Standards](./development/svg-and-icons.md) — icon Vue components in `components/icons`, `PIcon`, `currentColor`, adding icons.

## Analytics

- [Analytics Event Dictionary](./analytics/event-dictionary.md) — every PostHog event (question, trigger, properties, dedup, source) and the route-by-route privacy and replay coverage.
- [Backend Analytics Event Contract](./analytics/backend-contract.md) — proposal: authoritative backend events, identity and entity mapping, envelope, dedup, post-commit emission, correlation.
- [Analytics Funnels and Dashboards](./analytics/funnels-and-dashboards.md) — setup specs for the product funnels, the four dashboards, heatmaps, and shared definitions (Asia/Tehran, active user, internal traffic).
- [PostHog PM Checklist](./analytics/pm-checklist.md) — the PM acceptance checklist with the status of every item (implemented, staging test, PostHog setup, backend, decision).
- [Analytics Rollout, Rollback, and Open Work](./analytics/rollout.md) — staged rollout, kill switches, validation evidence, unverified items, governance decisions, and draft tasks.

## Quality

- [Code Quality](./quality/code-quality.md) — self-documenting code, comments, and AI-generated code expectations.
- [Code Review](./quality/code-review.md) — developer/reviewer responsibilities and the review quality gate.
- [Performance](./quality/performance.md) — performance expectations and cleanup rules.
- [Definition of Done](./quality/definition-of-done.md) — completion checklist.

## Workflow

- [AI-Assisted Implementation Workflow](./workflow/implementation-workflow.md) — developer gives the task/plan → per step: implement, validate, self-review, **developer approves the commit**, commit → next step.
- [Merge Requests](./workflow/merge-requests.md) — branches, commit/MR size limits, planning tasks (incl. AI) into reviewable commits, `Major` stacked-MR workflow, MR template.

## Tech Debt

- [Tech-Debt List](./tech-debt.md) — the team's single list of known tech debt (`TD-NNN` entries), how to add an entry, linking it to a Jira tech task, and removing it when fixed.

## AI-Assisted Development

- [MCP Setup — GitLab, Jira, and Figma](./ai/mcp-setup.md) — one-time developer setup (uv, tokens, env vars, Figma sign-in), verification, and what agents may do on GitLab, Jira, and Figma.
- [Agentic Development Architecture](./ai/agentic-architecture.md) — Claude Code (primary) + Codex setup, rules root guidance must surface, canonical Skills, reviewer mapping, path-scoped rules and hooks, library docs, MCP integrations (GitLab, Jira, Figma), planned Refactorer, test writer, onboarding, and knowledge sharing, change protocol.

## Operations

- [Deployment](./operations/deployment.md) — static build strategy, environments, and deployment prerequisites.

## Planned Documentation

Create these documents when their standards become substantive enough to maintain independently:

- `quality/testing.md`
- `quality/error-handling.md`
- `quality/security.md`

Do not create empty policy documents only for structural symmetry.

## Routing Guide

| Task | Start with |
| --- | --- |
| Build or change a page flow | `architecture/page-architecture.md` |
| Any task that adds, changes, or calls an endpoint | `development/api-and-data-fetching.md` (mandatory rules at the top) + `architecture/page-architecture.md` |
| Work on a Pinia store | `development/stores.md` |
| Work on a composable | `development/composables.md` |
| Build/change a component or pick one to reuse | `development/design-system.md` + `development/components.md` + `architecture/project-structure.md#component-structure` |
| Style UI (colors, typography, breakpoints, base classes) | `development/design-system.md#1-foundations` |
| Implement UI from a Figma design, or update the Figma file links | `development/figma.md` + `development/design-system.md` |
| Add analytics events, change PostHog config, or touch replay masking | `development/analytics.md` |
| Add or change an icon | `development/svg-and-icons.md` |
| Change routes, layouts, guards, env variables, or global plugins | `development/vue-and-vite.md` |
| Add a page/route, decide where code belongs, or pick components | `architecture/project-structure.md` |
| Change AI/agent configuration, Skills, subagents, MCPs, or shared agentic workflows | `ai/agentic-architecture.md` |
| Review code | `quality/code-review.md` + the docs relevant to the changed domain |
| Implement a task with an AI agent (commit approval per step) | `workflow/implementation-workflow.md` + `workflow/merge-requests.md` |
| Plan a task (commit/MR slicing, Major tasks) or prepare an MR | `workflow/merge-requests.md` + `quality/definition-of-done.md` |
| Found a pre-existing bug, legacy code, a code/doc mismatch, or a needed refactor outside the task; or plan tech tasks | `tech-debt.md` |
| Deploy the application | `operations/deployment.md` |
| Change crawl/index behavior or server headers | `operations/deployment.md` |

## Documentation Rules

- Each rule should have one canonical owner.
- Link to rules instead of duplicating them across multiple documents.
- Keep documents domain-focused; split only when a document develops a clearly independent responsibility.
- Update related links when ownership moves.
- Project-specific conventions take precedence over generic framework recommendations unless they are technically incompatible.
