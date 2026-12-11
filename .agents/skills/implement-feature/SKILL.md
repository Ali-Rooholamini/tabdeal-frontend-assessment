---
name: implement-feature
description: Implement a task, description, Jira task, or plan given by the developer in this Vue 3 + Vite SPA (plain JavaScript, not Nuxt), using the project's documented standards. Each step of the input is one commit, and every commit waits for the developer's explicit approval. Does not plan on its own. Do not use for review-only, explanation-only, or bug-diagnosis-only tasks.
---

# Implement Feature

Implement the developer's input (task, description, Jira task, or plan) as the smallest coherent change that fits the repository's documented architecture.

The commit workflow is defined in `docs/workflow/implementation-workflow.md`. Read it at the start of every task and follow it exactly. **Never commit without the developer's explicit approval of that step.** This Skill adds the project-specific engineering knowledge needed to implement.

## Read the input

- Use the developer's input as given. Do not create your own plan.
- If the input is or contains a Jira key (e.g. `PS-123`) and the Jira MCP server is available, read the issue (description, acceptance criteria, sub-tasks, linked MRs) and treat it as the input. Sub-tasks or numbered steps in the issue are the steps. Do not comment on or transition the issue unless the developer asks.
- If the input or the Jira issue links a Figma design and the Figma MCP server is available, read `docs/development/figma.md` first and follow its call budget. Read only the linked nodes, and treat the design as **what** to build, not as code to copy. Never write to Figma.
- If the input has steps (numbered steps, a plan, Jira sub-tasks), each step is one commit, in order. If it has no steps, the whole input is one step.
- If a step is clearly too large for one commit, say so, suggest a split into commits, and wait for the developer's decision.
- The task is **one MR by default**. Only beyond the MR limits in `docs/workflow/merge-requests.md` may you suggest several MRs or a Major task, and you continue as one MR unless the developer approves the split.
- If the input is unclear, contradicts project standards, or depends on an unknown backend contract, ask before implementing.

## Understand and inspect

- Establish the intended outcome, constraints, affected flows, and completion criteria from the input.
- Inspect the affected code path and nearby representative implementations. Prefer new-structure examples (`Base*`, `common/`, `.then()` request flows). Read legacy `P*` and `try/catch` code only as context, not as a pattern to copy.
- Decide where the code belongs: page (`src/pages`), feature components (`components/pages/<feature>`), shared UI (`components/global` / `components/common`), `services/<domain>`, `stores/`, `composables/`, `constants/<domain>/`, or `utils/`. See `docs/architecture/project-structure.md`.
- Use `docs/README.md` to read only the documents relevant to the step's domains. When the step adds, changes, or calls an endpoint, always read `docs/development/api-and-data-fetching.md` → "The Two Mandatory Rules".

## Implement each step

- Implement only the current step's responsibility. If something outside the input is needed, stop and ask.
- Reuse appropriate existing components, composables, services, stores, utilities, constants, and contracts. Extend an existing `Base*` / `common/` component with a prop or slot instead of creating a near-duplicate. Never create a new `P*` component.
- Endpoints go into the matching `services/<domain>` file. Callers use `.then().catch().finally()` with `useLoading()` and `errorMessage()`.
- Do not guess backend request or response contracts. Establish them from the input, docs, existing verified consumers, or available tools. If a required contract cannot be determined reliably, stop and ask.
- Keep API, state, page orchestration, and component responsibilities aligned with their canonical documents.
- Keep edits scoped. Do not refactor or reformat unrelated code. Run Prettier/ESLint fixes only on the files you changed.
- Do not add a dependency (if needed: `yarn add`, only with approval), change a shared component or service contract, add an env variable, or change routes/permissions without asking.
- When implementation depends on version-sensitive library behavior, check the official docs for the installed versions in `package.json`. Do not let generic framework guidance override intentional project conventions.

Update canonical documentation only when the input intentionally changes a maintained project contract or standard. Do not duplicate the new rule in this Skill or in `AGENTS.md`.

## Record tech debt

While inspecting and implementing, you will meet problems that are not part of the step: a pre-existing bug or risk, legacy or old code that conflicts with the standards, a mismatch between code and docs (or between two docs), a conflict, a mistake, a refactor the code needs, dead code, a stale `TODO`, or an unconfirmed backend contract.

- Do not fix them in the step (no unrelated refactors), and do not drop them silently either.
- Record each one in `docs/tech-debt.md`, following its "How This List Works" and "Adding an Entry" sections: search for an existing entry first, extend it if found, otherwise add a new `TD-NNN` entry with the template. Write only what you verified.
- Problems that your own change introduces are not tech debt. Fix them in the step.
- If the problem blocks the step, stop and ask instead.
- List the recorded entries at the commit gate (`Tech debt recorded`), and include `docs/tech-debt.md` in the step's commit paths.

## Validate and self-review each step

- `yarn build` must pass. `yarn eslint <changed files>` must show no new errors. There is no automated test suite.
- Self-review the step's diff (your own check, not the `reviewer` sub-agent): correctness, scope growth, dead code, `console.log`, commented-out code, unclear generated comments, missing cleanup, the project-specific checklist in `docs/quality/code-review.md`, and the commit size limits.
- List the manual checks the developer should do (flows, loading / empty / error states, mobile < 1024px and desktop, RTL). You cannot run the app in a browser, so never claim that you did.

## Commit gate → Commit → Next step

- Present the step in the workflow's format and **stop and wait for explicit approval**.
- On requested changes: fix inside the step, re-validate, present again.
- On approval: `git add` any new files of the step, then commit **only the step's paths**: `git commit -m "<message>" -- <paths>`. Never `git add -A` / `git add .` / `git commit -a`, because the developer may have their own staged changes. Do not push. Then start the next step.
- After the last step: summary of commits, the tech-debt entries recorded (TD IDs), remaining manual checks, a draft MR description, and what could not be verified.
