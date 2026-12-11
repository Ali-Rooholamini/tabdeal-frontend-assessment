# Repository Guidance

## Project context

PayStar merchant panel: a **Vue 3 + Vite 5 single-page application in plain JavaScript**. It is **not Nuxt**: there is no SSR, no Nuxt layers, and no TypeScript. All code lives under one `src/` root. The UI is Persian and RTL.

The codebase has two component generations: the **new structure** (`components/global` `Base*`, `components/common`, `components/template`), which all new UI uses, and the **legacy `P*` components** (`components/atoms`, `components/molecules`), which agents must understand but must not extend with new `P*` components.

Treat the repository as a shared, team-wide engineering environment. Guidance must work predictably for developers at different experience levels.

## Non-negotiable project rules

These are the rules agents most often get wrong. Each one is owned by the linked document. Read it when the task touches that area.

| Rule | Canonical doc |
| --- | --- |
| Endpoints exist **only** as functions in `src/services/` built on `ApiService` / `authApiService`. Callers consume them **only** as `.then().catch().finally()` chains. **No `async/await` + `try/catch` around service calls.** | `docs/development/api-and-data-fetching.md` → "The Two Mandatory Rules" |
| New UI uses `Base*` / `common/` / `template/` components; reuse or extend existing ones before creating; never add new `P*` components; never mix legacy `P*` inputs with `BaseForm`. | `docs/architecture/project-structure.md` → "Component Structure" |
| Pages own requests and orchestration; components receive props and emit. | `docs/architecture/page-architecture.md` |
| **Never commit without the developer's explicit approval of that step.** Each step of the developer's input is one commit; respect commit and MR size limits; large work uses the `Major` stacked-MR workflow. | `docs/workflow/implementation-workflow.md`, `docs/workflow/merge-requests.md` |
| Existing (legacy) code is evidence of current state, not a convention to copy. No unrelated refactors. | `docs/quality/code-quality.md` |

## Mandatory review delegation

- For every prompt that requests a review, code review, branch review, diff review, commit review, merge-request review, self-review, quality gate, or equivalent review work, the active coordinating agent must run the dedicated `reviewer` sub-agent as its first task action.
- The reviewer must follow the repository's canonical `code-review` procedure (`.agents/skills/code-review/SKILL.md`) completely.
- This delegation is mandatory even when the requester does not mention agents or delegation.
- The coordinating agent must run its own reviewer pass even if a developer or another agent already reviewed the change. A developer agent's self-review does not replace the independent reviewer pass.
- Base the final review response on the reviewer's evidence-backed results. Do not skip the reviewer in favor of reviewing inline.
- The agent's own self-check of its work inside the implementation workflow is **not** a review request and does not trigger the reviewer. Run the reviewer only when a developer asks for a review.

## Sources of truth

- The task defines the requested outcome and constraints.
- The current repository defines what is already implemented and which patterns are in active use.
- `docs/` owns project-specific architecture and engineering standards. Start with `docs/README.md` (it contains a routing table), then read only the documents relevant to the task.
- When existing code conflicts with project documentation, follow the documented standard for new work and flag the inconsistency when relevant.
- For current or version-sensitive library facts (Vue 3.5, Vite 5, Vue Router 4, Pinia 2, VueUse, Tailwind CSS 3, DaisyUI 4), use the official documentation for the **installed** versions in `package.json` (e.g. `v3.tailwindcss.com`, `v4.daisyui.com`, `v5.vite.dev`; `vuejs.org/llms.txt`), not the latest majors. Project documentation stays authoritative for how this repository uses them, unless technically incompatible.

Do not invent project conventions. If the task conflicts with documented standards or established architecture, identify the conflict before proceeding with a materially different design.

## Working principles

- Inspect the affected code and nearby examples before designing or editing. Prefer examples from the new structure; read legacy code only as context.
- Prefer appropriate existing components, composables, services, utilities, constants, and patterns over new abstractions.
- Keep changes scoped to the requested outcome. Do not refactor, reformat, or fix unrelated code.
- Record the out-of-scope problems you find (pre-existing bugs, legacy code, code/doc mismatches, conflicts, needed refactors) in the shared tech-debt list, `docs/tech-debt.md`, instead of fixing them or dropping them.
- Do not silently change architecture, dependencies, public component or service contracts, routes, route permissions, or environment variables.
- Keep canonical rules in `docs/`; link to them from AI workflows instead of duplicating them.
- For changes to the repository's AI-assisted development setup (Skills, agents, rules, hooks, MCP integrations, agent configuration), read `docs/ai/agentic-architecture.md` first.
- Developers remain responsible for understanding and validating AI-generated work.

## Task baseline

For non-trivial changes:

1. Understand the intended behavior and completion criteria.
2. Inspect the affected flow and identify where the code belongs (page, `components/pages/<feature>`, shared `global/`/`common/`, `services/`, `stores/`, `composables/`, `constants/`, `utils/`).
3. Use `docs/README.md` to select the relevant project standards.
4. Inspect representative existing implementations.
5. Work from the developer's input (task, description, Jira task, or plan). Do not plan on your own initiative; plan only when the developer asks (e.g. plan mode). A task is **one MR by default**. Only if it is beyond the MR limits in `docs/workflow/merge-requests.md` may you *suggest* several MRs or a Major task, and you split only after the developer approves.
6. Implement as defined in `docs/workflow/implementation-workflow.md`: each step of the input is one commit. For each step, implement, validate, self-review, present, and **wait for explicit approval before committing** it.

Use a repository Skill when its description matches the requested workflow. Use specialized agents for bounded work when delegation improves isolation or review quality.

## Git

- The integration branch is **`paystar-dev`**. Use `origin/paystar-dev` as the default base for branch reviews and merge-base computations. `origin/HEAD` points to a non-existent `dev` branch, so do not rely on it.
- A part MR of a `Major` task targets the Major branch or the previous part's branch, not `paystar-dev`. Use the MR's real target branch as the base.
- Commit only after the developer explicitly approved that step (`docs/workflow/implementation-workflow.md`) or explicitly asked for a commit. Commit only the step's files by explicit path (`git commit -m "..." -- <paths>`), because a plain `git commit` also commits whatever the developer staged. Never use `git add -A` / `git add .` / `git commit -a`.
- Do not push, rebase, amend earlier commits, or open merge requests unless the developer asks for it.

## GitLab and Jira (MCP)

The `gitlab` (git.paystar.ir) and `mcp-atlassian` (Jira Data Center, jira.paystar.ir) MCP servers are configured for both agents. Setup: `docs/ai/mcp-setup.md`.

- **Read freely** to get context: a Jira key in the task (e.g. `PS-123`) means read that issue (description, acceptance criteria) before implementing. An MR reference (`!123` or URL) means read its target branch, diff, and discussions before reviewing.
- **Write only when the developer explicitly asks**: create or update an MR, post review threads, notes, or comments, change a Jira issue or its status. Never do it as a side effect of another task.
- **Never merge, approve, or rebase an MR.** Only the team lead merges (`docs/workflow/merge-requests.md`). These tools are disabled by configuration.
- **Sign everything you post.** Every GitLab note/thread and Jira comment written by an agent ends with: `🤖 Posted by <Claude Code | Codex> on behalf of @<developer>.`
- MR descriptions follow the template in `docs/workflow/merge-requests.md`.

## Figma (MCP)

The `figma` MCP server (Figma's remote server, signed in with the shared team design account) is configured for both agents and is **read-only**. Setup: `docs/ai/mcp-setup.md`.

- A Figma link in the task means read that node before implementing. No link means no Figma call.
- Everyone signs in with the shared team design account (Professional plan, Full seat), so its read-call limit is shared by the whole team. Follow the call budget and the design-to-code rules in `docs/development/figma.md`.
- Never write to or comment on Figma files.

## Validation

- Inspect the final diff and the complete affected flow, not only edited lines.
- **Yarn 1 is the project's package manager.** Write and run commands in the Yarn form. If the developer says they use npm, use the npm equivalents from `docs/architecture/project-structure.md` → "Package Manager and Scripts". Add dependencies only with Yarn, and only when the task requires it.
- Available checks (there is **no automated test suite**):
  - `yarn build` — production build; must pass.
  - Lint **only the changed files**: `yarn eslint <changed files>` (read-only). The repository has pre-existing lint errors, so a full-repo lint fails regardless of your change. Do not fix lint errors in files outside the task, and do not report pre-existing errors as caused by the change.
  - `yarn lint` runs ESLint on the whole repo **with `--fix` and modifies files**. Do not use it as a check, and never in a read-only review.
  - `yarn format` runs Prettier `--write` on all of `src/`. Do not run it as part of a feature, because it reformats unrelated files. Use `yarn prettier --write <changed files>` instead.
- Validate behavior proportionally to the change, including likely regressions and the loading / empty / error states where relevant. Without a browser check, say that the flow was not run.
- Never claim a check, test, browser flow, or MCP lookup was performed unless it actually was.
- Report validation performed, failures encountered, and anything that could not be verified.
