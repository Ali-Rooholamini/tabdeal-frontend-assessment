---
name: code-review
description: Review uncommitted changes, a branch comparison, commit, patch, or merge-request diff in this Vue 3 + Vite repository. Use when asked for code review, self-review, or a pre-MR quality gate; report evidence-backed findings without editing code. Do not use for implementation or general code explanation.
---

# Code Review

Review the requested change as a read-only quality gate before human review. Do not modify repository files, the git index, or branches while using this Skill.

## Determine the review scope

- Use the target, requirements, acceptance criteria, and merge-request context supplied by the requester.
- If the target is a GitLab MR (`!123` or URL) and the GitLab MCP server is available, read the MR with its read tools: source/target branch (the real base), description, changed files and diffs, and existing discussions. If a Jira key is linked, read the issue for acceptance criteria. Never post, approve, or change anything on GitLab or Jira during review.
- If no target is specified, review all uncommitted changes (staged and unstaged) against `HEAD`.
- If the working tree is clean and a branch review is implied, review the current branch against its merge-base with **`origin/paystar-dev`**. Do not rely on `origin/HEAD`, which points to a non-existent `dev` branch. Run `git fetch` first so the remote-tracking ref is current.
- If the branch is a part of a `Major` task (stacked MRs), the base is the MR's real target (the `major/*` branch or the previous part's branch), not `paystar-dev`. Ask for the target only when the ambiguity would materially change the result.
- Inspect repository status and the complete diff, including additions, deletions, renames, and configuration.
- For branch and MR reviews, also inspect the **commit list** (`git log --stat <base>..HEAD`). Commits are reviewed one by one by humans, so commit structure is part of the review.
- Inspect generated or dependency files when they are part of the change and materially relevant to its behavior or risk.
- Do not invent missing product requirements or design intent. Record material missing context as a validation gap.

## Load project context

1. Read `docs/quality/code-review.md`, including its project-specific checklist.
2. Use `docs/README.md` to select only the architecture, development, quality, workflow, or operations documents relevant to the changed domain. If the change touches `src/services/`, or any code that calls a service, read `docs/development/api-and-data-fetching.md`.
3. For a pre-MR readiness review or a branch/MR review, also read `docs/quality/definition-of-done.md` and `docs/workflow/merge-requests.md` (size limits, commit rules, `Major` workflow).
4. Inspect surrounding code, callers, consumers, and representative implementations needed to understand the complete affected flow.
5. Consult official library docs (for the installed versions in `package.json`) only when a conclusion depends on version-sensitive library behavior.

## Review the affected flow

Prioritize issues involving:

- incorrect behavior, broken edge cases, regressions, or incomplete requirements;
- request lifecycle, navigation, route guards/permissions, user-flow, state, or data-contract failures;
- violations of the mandatory API rules: endpoints outside `services/`, `async/await` + `try/catch` around service calls, missing `.finally()` loading cleanup, no `errorMessage()`, or a new or changed cache without the cache decision of `docs/development/api-and-data-fetching.md` → "The Cache Decision" (no cache report in the MR description, no explicit TTL, or user-specific data without a reset path);
- component-structure violations: new `P*` components, duplicated instead of extended `Base*`/`common/` components, legacy inputs mixed into `BaseForm`, requests in components where the page should own them;
- unsafe data handling, exposed secrets (including values committed to `.env*` files), or security-sensitive behavior;
- maintainability problems with a concrete future cost;
- relevant performance or cleanup failures;
- missing validation tied to a specific regression risk;
- for branch/MR reviews: commits beyond the commit size limits, commits mixing responsibilities or mechanical with behavioral changes, unrelated scope growth, MR quality problems. An MR beyond the MR limits is **not** a finding: mention it, with a suggested split, under open questions (one MR is the default; splitting needs developer approval).

Reason about the complete affected flow rather than only the changed lines. For a follow-up review, verify the requested corrections and re-check the original flow for regressions.

Checks you may run (read-only only):

- `yarn eslint <changed files>` (no `--fix`). The repo has pre-existing lint errors, so attribute only errors in changed lines to the change.
- `yarn build` writes only to the git-ignored `dist/`. Run it only when the build result materially affects a conclusion.
- Never run `yarn lint` (`--fix`), `yarn format`, `prettier --write`, `yarn install`/`add`, or any command that changes files, the index, or branches.

Ignore formatting that is already enforced mechanically, and preference-only style comments. Do not report a project-standard violation without locating its canonical document or demonstrating the concrete engineering impact.

## Classify findings

- **Blocker:** Unsafe to merge because it creates severe security, data-integrity, or core-flow failure.
- **High:** Likely user-visible failure, regression, or major architectural contract violation (including the mandatory API rules).
- **Medium:** Concrete defect or maintainability risk with limited impact or a less common trigger.
- **Low:** Small but actionable risk worth correcting; never use this level for personal preference.

Create a finding only when the diff and surrounding evidence support an actionable risk. Put plausible but unverified concerns under validation gaps instead of presenting them as defects.

## Report

List findings first, ordered by severity: blocker, high, medium, then low.
Use exactly the finding severity labels `Blocker`, `High`, `Medium`, and `Low`. Do not replace them with alternative categories such as `Blocking`, `Should Fix`, `Warning`, `Nice to Have`, or similar labels.
Do not list conditional or unverified concerns as findings. Place them under open questions or validation gaps until the missing condition is established.
Do not list pre-existing issues as findings for the reviewed change. Mention them only as residual risks or context when they materially affect validation of the changed flow, and report them under **Tech-debt candidates** (see below).

Each finding must include:

- severity and a concise title;
- the narrowest useful file and line reference;
- the triggering scenario and supporting evidence;
- the concrete user or engineering impact;
- a recommended direction, without silently applying a fix;
- the canonical project-standard reference when the finding is based on a documented project rule or architectural contract.

After findings, report:

- open questions or validation gaps;
- **Tech-debt candidates:** verified pre-existing issues you met in the affected flow (bugs, legacy code against the standards, code/doc mismatches, needed refactors). For each: a proposed priority (🔴/🟠/🟢), title, `file:line`, and a one-line reason. Search `docs/tech-debt.md` first, and cite the existing `TD-NNN` instead when the item is already listed. Do not edit the list; the requester adds the entries. Write "none" when there are none;
- for branch/MR reviews: MR size (counted files / changed lines per `docs/workflow/merge-requests.md`) and any commit outside the commit limits;
- the review target (base and head) and relevant project documents consulted;
- checks or runtime evidence actually inspected.

If no meaningful findings remain, state that explicitly. Never imply that AI review is human approval, and never claim functional, browser, design, or test validation that was not performed.
