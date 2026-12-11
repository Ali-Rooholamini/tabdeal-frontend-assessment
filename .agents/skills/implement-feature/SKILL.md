---
name: implement-feature
description: Implement a developer-supplied task or plan for the Tabdeal Nuxt 4 assessment. Follow canonical engineering standards and wait for explicit approval before committing each step.
---

# Implement Feature

Read `docs/workflow/implementation-workflow.md` before starting. Use the developer's scope and sequence.

## Understand and inspect

- If the task references a GitHub issue, read its description and acceptance criteria with the available read integration. For a linked design, follow `docs/development/figma.md` and read the relevant frame.
- Use `docs/README.md` to select the canonical standards. Read the API guide for work that calls a service and the Page Architecture guide when the page owns state or requests.
- Inspect the affected flow, existing app components, and installed dependencies. Keep endpoint contracts in services and use Nuxt async data for route-owned fetches.

## Implement and validate the step

- Keep ownership aligned with the project architecture. Reuse shared components and existing Nuxt or VueUse behavior when it fits. Keep the change limited to the approved step.
- Record verified, out-of-scope issues in `docs/tech-debt.md`.
- Check the diff and apply the relevant validation in `docs/quality/definition-of-done.md`. Check the affected diff against docs/quality/code-quality.md as part of the current step.
- Present changed files, validation and its gaps, recorded tech debt, and the proposed commit. Wait for explicit approval. Commit only the step's paths, then begin the next planned step.
