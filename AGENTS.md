# Repository Guidance

This is the Tabdeal Rick and Morty assessment. The app uses Nuxt 4, Vue 3, TypeScript for new feature code, Tailwind CSS 3, and Yarn 1. Both the character list and detail pages must render on the server. The target UI is English and left-to-right.

## Project Standards

Start with [docs/README.md](docs/README.md) and read the documents related to the current task.

- [Page Architecture](docs/architecture/page-architecture.md) owns the Page Orchestrator rule. Pages coordinate requests and route state. Components receive props and emit user intent.
- [API and Data Fetching](docs/development/api-and-data-fetching.md) owns the endpoint and lifecycle rules. Put endpoint functions in `app/services/` and use Nuxt async data for route-owned results.
- [Project Structure](docs/architecture/project-structure.md#component-structure) and the [Design System](docs/development/design-system.md) govern component placement and reuse. Inspect existing shared components before adding another primitive.
- [Figma Design Context](docs/development/figma.md) identifies the assessment design. Read the relevant frames through an available read-only surface before implementing a design change.
- [Definition of Done](docs/quality/definition-of-done.md) defines validation, including SSR, responsive behavior, accessibility, and request states. Report what actually ran.
- Record verified issues outside the current change in [docs/tech-debt.md](docs/tech-debt.md).

## Implementation and Git

Follow the [implementation workflow](docs/workflow/implementation-workflow.md). Implement and validate the developer's current step, then wait for explicit approval before committing it. An explicit request to commit a specified change supplies that approval. Keep staged developer changes intact and commit by explicit path.

Work on the current assessment branch. Check the diff and relevant behavior as part of each implementation step. A separate review or pull request is outside the default workflow. Push or rewrite history only on explicit request.

## Integrations

Use [MCP Setup](docs/ai/mcp-setup.md) for GitHub, Figma, and Nuxt. Use GitHub to read repository context and Figma to read the assessment designs. External writes require the developer's explicit request. Consult Nuxt documentation for framework-specific decisions, using the installed major version as context.
