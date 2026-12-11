# Git, Commit, and Merge Request Standards

> **Status:** Active
> **Scope:** Branch naming, commit and MR size limits, planning work into reviewable units (including AI-implemented tasks), the `Major` stacked-MR workflow, and MR descriptions.
> **Related:** [Code Review](../quality/code-review.md), [Definition of Done](../quality/definition-of-done.md)

The repository is hosted on the company GitLab (`git.paystar.ir:paystar/paystar-front`), and tasks are tracked in Jira (`jira.paystar.ir`).

## Why Size Limits Matter More With AI

AI agents can produce a large diff in minutes. **Human review is the bottleneck, not writing code.** Review quality drops sharply once a reviewer has to hold more than a few hundred changed lines in their head, and AI-written code needs *more* careful review, not less.

So the unit of planning is the **reviewable change**:

```text
Task (Jira)
 └── Merge Request        one per task by default            ≤ 20 files / ≤ 800 lines
      └── Commit(s)        one responsibility each            ≤ 8 files  / ≤ 400 lines
```

**One task = one MR by default.** Commits keep it reviewable. Splitting a task into several MRs (or running it as a **[Major task](#major-tasks-stacked-merge-requests)**) is never the default: the agent may only **suggest** it when the task is beyond the MR limits, and it happens only if the developer approves.

Plan the commits **before** implementation, whether a human or an AI implements the task. The developer owns the plan (written by hand, from Jira, or made with the agent's plan mode). The agent implements it and commits one approved step at a time ([AI-assisted implementation workflow](./implementation-workflow.md)).

---

## Branches

* Integration branch: **`paystar-dev`**. Normal MRs target `paystar-dev`.
* One branch per MR, created from an up-to-date `paystar-dev` (or from the Major branch, see below), named `<type>/<short-kebab-description>`:

  | Prefix | Use |
  | --- | --- |
  | `feat/` | new feature or behavior (`feat/users-admin-route`) |
  | `fix/` | bug fix (`fix/accept-pasted-iban`) |
  | `hotfix/` | urgent production fix |
  | `refactor/` | behavior-preserving restructuring / migration (e.g. `P*` → `Base*`) |
  | `chore/` | tooling, config, docs, agentic setup (`chore/init-agentic`) |
  | `assets/` | icons / images only (`assets/update-flag-icons`) |
  | `major/` | the integration branch of a Major task (`major/payment-split`) |

* Do not force-push a branch that someone else has based work on (see stacked MRs below).

---

## Commits

### Message Format

Use the conventional style already used in the history:

```text
<type>(<optional scope>): <short imperative summary, lowercase>
```

* Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `style`, `perf`.
* Scope is the feature/area: `feat(users): connect back-to-admin-panel endpoint`, `fix(router): ...`.

### Commit Size and Responsibility

Reviewers review an MR **commit by commit**, so every commit must be reviewable on its own.

| Commit size (counted files / changed lines) | Rating |
| --- | --- |
| ≤ 8 files and ≤ 400 lines | ✅ Good |
| ≤ 12 files and ≤ 600 lines | ⚠️ Acceptable when it is still one responsibility |
| more | 💡 Too large to review commit by commit. Split it into several commits (the agent suggests the split, and the developer decides). |

The MR exclusions apply to commits too (icons, images, generated files, lockfiles are not counted; `docs/**/*.md` lines are not counted toward the line limit).

Rules:

* **One responsibility per commit.** It does one thing that can be described in one summary line without "and".
* **Builds and runs at every commit.** No commit leaves the app broken (`yarn build` passes). This keeps commits reviewable alone and makes `git bisect` usable.
* **Never mix mechanical and behavioral changes.** Formatting, renames, file moves, generated files, and lint autofixes go in their own commit (`style:` / `refactor:` / `chore:`), so the behavioral commit stays small and readable. Mechanical commits may exceed the size limit; say so in the message.
* No "WIP", "fix", or "changes" commits in an MR ready for review. Squash or reword them locally before requesting review. Never rewrite history that others have built on.

### Typical Commit Plan for a Page

A good default slicing for a new page or flow. Each line is one commit:

```text
1. feat(<area>): add <domain> service functions        services/<domain>.js (+ constants)
2. feat(<area>): add <page> route and page skeleton     pages/..., definePage, routePermissions
3. feat(<area>): add <Component> for <purpose>          components/pages/<feature>/... (one commit per component)
4. feat(<area>): connect <page> to api                  fetch flow, loading / empty / error states
5. feat(<area>): add <action> flow                      submit/edit/delete flows, toasts
6. style / chore: lint, format, cleanup                 only if needed, mechanical only
```

---

## Merge Request Size

Counted: files and changed lines (added + removed) in the MR diff.

Not counted: icon files (`src/components/icons/**`), images (`src/assets/images/**`), generated files (`auto-imports.d.ts`, `components.d.ts`, `typed-router.d.ts`, `.eslintrc-auto-import.json`), and lockfiles (`yarn.lock`, `package-lock.json`).

Documentation in `docs/**/*.md` counts as files but **not** toward the line limit, because prose is reviewed differently from code.

| MR size | Rating |
| --- | --- |
| ≤ 20 files and ≤ 800 lines | ✅ Good |
| ≤ 30 files and ≤ 1500 lines | ⚠️ Acceptable. Keep the commits clean, and say in the description what the reviewer should focus on. |
| > 30 files or > 1500 lines | 💡 Large. The agent **suggests** a split (several MRs or a Major task) and explains why. It stays one MR unless the developer approves the split. |

Not subject to the limits:

* The **final Major MR** (`major/*` → `paystar-dev`). Its parts were already reviewed under the normal limits.
* Purely mechanical MRs (mass rename, formatting, generated code), when the description says so and the diff contains nothing else.

---

## Major Tasks (Stacked Merge Requests)

A **Major** task is a large, self-contained piece of work that cannot be reviewed as one MR and must not reach `paystar-dev` half-finished. It is a **developer decision**: the developer labels a task `Major`, or approves an agent's suggestion to run it as one. For example, a new panel section with 7 routes, its pages, and its components. In GitLab, the Major MR is labeled `Base` or `Major`. Both labels mean the same thing, and `Base` is the label that exists in the project today. In Jira, the task is labeled `Major`.

### Structure

```text
paystar-dev
  └── major/payment-split                 ← Major branch, Draft MR "Major: payment split" → paystar-dev
        ├── feat/payment-split-01-services        MR → major/payment-split
        ├── feat/payment-split-02-partners-page   MR → major/payment-split
        ├── feat/payment-split-03-partner-drawer  MR → major/payment-split
        └── ...
```

* Every part MR follows the **normal MR and commit size limits**. One page per part is a good default.
* Part branches **cannot** be named `major/<feature>/...`. Git cannot have a branch `major/x` and a branch `major/x/part` at the same time. Use `feat/<feature>-NN-<desc>` for parts.

### Ownership

* The **task owner** leads the Major MR. They create the Major branch, keep the parts checklist up to date, merge `paystar-dev` into the Major branch, and resolve conflicts.
* **Only the team lead** may merge the Major MR into `paystar-dev`.

### Workflow

1. **Start the Major.** Create `major/<feature>` from `paystar-dev` and open a **Draft** MR `major/<feature>` → `paystar-dev`, labeled `Base` or `Major`. Its description lists the planned parts as a checklist (see template below). If GitLab refuses an MR without changes, push an empty commit: `git commit --allow-empty -m "chore(<feature>): start major task"`.
2. **Independent parts** (no code dependency on another open part): branch from `major/<feature>` and target `major/<feature>`.
3. **Dependent parts** (part 3 needs code from part 2): branch from the previous part (`feat/x-03` from `feat/x-02`) and **target the previous part's branch**. The reviewer then sees only part 3's own changes, not part 2's again.
4. **Propagate review changes down the stack.** When part 2 changes during review, merge part 2 into part 3 (`git merge feat/x-02` on `feat/x-03`). Use merge, not rebase plus force-push, because others' branches depend on it.
5. **Merge strictly in order.** Merge part 2 into the Major branch, then retarget part 3 to `major/<feature>` (GitLab does this automatically when part 2's branch is deleted on merge; otherwise change the target by hand), then merge part 3, and so on. Parts can be *approved* in any order, but are *merged* in order.
6. **Do not squash** part MRs in a stack. Squashing rewrites commits, so the next part would contain duplicated history and conflicts.
7. **Keep the Major branch fresh.** Merge `paystar-dev` into `major/<feature>` regularly (at least after every few merged parts, and before the final MR) so the final integration has no large conflicts. Resolve conflicts on the Major branch, in a dedicated merge commit.
8. **Finish.** When every part is merged, mark the Major MR ready. Its review is an **integration review**: run the full flow across all pages, check navigation, permissions, mobile and desktop, and conflicts with `paystar-dev`. It must contain no new feature code that was not reviewed in a part, only sync merges and conflict fixes. The **team lead** reviews it and merges it into `paystar-dev`.

### Major MR Description Template

```md
## Title

Major: <section name>

## Task

- [TASK-123](https://jira.paystar.ir/browse/TASK-123)

## Parts

- [ ] !101 feat/payment-split-01-services — service functions + constants
- [ ] !102 feat/payment-split-02-partners-page — partners page (depends on !101)
- [ ] !103 feat/payment-split-03-partner-drawer — add/edit partner drawer
- [ ] ...

## Integration Notes

<!-- routes added, permissions, env variables, shared components changed, known follow-ups -->
```

### Planning a Major Task for AI Implementation

1. Split the section into parts (≈ one page / one flow each), and mark which parts depend on which.
2. For each part, write the commit plan ([typical commit plan](#typical-commit-plan-for-a-page)).
3. Give the agent **one part at a time**, on its own branch, with its commit plan. Review and merge it before starting dependent parts when possible. This keeps every AI-generated diff within reviewable size and stops mistakes from spreading into later parts.
4. Inside each part, the agent follows the [AI-assisted implementation workflow](./implementation-workflow.md): one step = one commit, each approved by the developer before it is committed.

---

## Merge Request Description

Every MR must explain **what changed, why, and which task it addresses**.

```md
## Title

<!-- Short summary of the change -->

## Task

- [TASK-123](https://jira.paystar.ir/browse/TASK-123)

## Description

<!-- What changed and why -->

-
-
```

### Example

```md
## Title

Connect back-to-admin-panel endpoint for admin user sessions

## Task

- [TASK-123](https://jira.paystar.ir/browse/TASK-123)

## Description

- Added `backToAdminPanel` service in `services/admin/admin.js`
- Added `BackToAdminPanelItem` to `common/` and used it in the profile menu
- Admin session backup is cleared on logout (`clearAdminSessionBackup`)
```

### Additional Information

Include any context the reviewer needs **before starting the review**, especially:

* important architectural changes and non-obvious decisions;
* behavior changes and potential side effects;
* new or changed env variables, route permissions, or redirects;
* legacy code intentionally left untouched (and why);
* a new or changed cache: its cache report and the developer's decision ([API and Data Fetching → The Cache Decision](../development/api-and-data-fetching.md#the-cache-decision));
* for a part MR: which Major it belongs to and which part it depends on;
* why the MR is in the ⚠️ size range, if it is;
* what could **not** be verified (e.g. no backend access for an endpoint).

Screenshots or a short recording are expected for visible UI changes (mobile and desktop).
