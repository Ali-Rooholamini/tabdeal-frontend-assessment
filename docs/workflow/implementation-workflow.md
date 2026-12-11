# AI-Assisted Implementation Workflow

> **Status:** Active
> **Scope:** How an AI agent implements a task the developer gives it, and the mandatory developer approval before every commit.
> **Related:** [Merge Requests](./merge-requests.md) (commit/MR size, `Major` workflow), [Code Review](../quality/code-review.md), [Definition of Done](../quality/definition-of-done.md), [Agentic Architecture](../ai/agentic-architecture.md)

**The developer owns the task and its plan. The agent implements. The developer approves every commit.**

* The agent does **not** plan the task on its own initiative. The developer decides what to give it.
* The agent implements the input with the project's standards and knowledge.
* **Nothing is committed without the developer's explicit approval.** When the input has steps, each step is one commit and goes through the approval gate before the next step starts.

```text
Developer: task / description / Jira task / plan (e.g. from plan mode)
  │
  ▼
1. Read the input ── has steps? ── no ──► single step (the whole input)
  │ yes
  ▼
2. Implement step N (only its scope)
  ▼
3. Validate + self-review: yarn build · yarn eslint <changed files> · diff check
  ▼
4. Present the step and STOP ──► COMMIT GATE: developer reviews the changes
                                     │
                    changes requested? ── yes ──► fix ──► back to 3
                                     │ approved
                                     ▼
5. Commit step N (only its files)
  ▼
6. More steps? ── yes ──► step N+1 (back to 2)
  │ no
  ▼
7. Finish: summary + MR description draft (push / MR only when asked)
```

---

## Input — the Developer's Choice

The developer starts the work with any of these, as they prefer:

* a **task or description** in their own words;
* a **Jira task** (description, acceptance criteria, sub-tasks);
* a **plan** made beforehand, for example with the agent's plan mode, then handed to the implementation Skill;
* a single part of a `Major` task ([Merge Requests](./merge-requests.md#major-tasks-stacked-merge-requests)).

Planning is optional and is done by the developer, or by the agent only when the developer explicitly asks for a plan (e.g. plan mode). When the developer plans, use the [commit planning rules](./merge-requests.md#commits): one responsibility per step, within the commit size limits, and every step leaves the build passing.

## 1. Read the Input

* **The input has steps** (numbered steps, a plan, Jira sub-tasks, "first … then …"): each step becomes **one commit**, implemented in the given order.
* **The input has no steps:** the whole input is **one step** (one commit).
* The agent does **not** silently re-plan:
  * If a step looks too large for one commit, the agent says so and suggests how to split it into commits, then **waits for the developer's decision**.
  * The whole task stays **one MR**. Only if it is beyond the [MR limits](./merge-requests.md#merge-request-size) may the agent *suggest* several MRs or a Major task. It continues as one MR unless the developer approves the split.
  * If the input is unclear or contradicts project standards, the agent asks before implementing.
* Before the first step, the agent states in one or two lines how it will proceed (e.g. "3 steps → 3 commits, starting with step 1: …"). This is a summary of the developer's input, not a new plan, and needs no approval unless the agent proposed a split.

## 2. Implement One Step

* Implement **only the current step's responsibility**. Do not start the next step early, and do not "quickly fix" unrelated things.
* If the step needs something outside the input (another area, a contract change, a refactor, a new dependency), **stop and ask**. Do not slip it into the current step.
* **Record what you find but must not fix.** A pre-existing bug or risk, legacy code that conflicts with the standards, a mismatch between code and docs (or between two docs), a conflict, a refactor the code needs, dead code, or an unconfirmed contract that the step does not require you to change: do not fix it in the step. Add it to the [tech-debt list](../tech-debt.md#adding-an-entry) (search first, then add a new entry or extend the existing one) and continue. Ask only if the problem blocks the step.
* Follow the project standards the step touches (routed via [docs/README.md](../README.md)), especially [the mandatory API rules](../development/api-and-data-fetching.md#the-two-mandatory-rules) and the [component structure](../architecture/project-structure.md#component-structure).

## 3. Validate and Self-Review the Step

* `yarn build` must pass, because every commit must build ([commit rules](./merge-requests.md#commit-size-and-responsibility)).
* `yarn eslint <changed files>` has no new errors. Format the changed files with `yarn prettier --write <changed files>`.
* The agent self-reviews the step's diff against the [project-specific review checklist](../quality/code-review.md#project-specific-review-checklist) and the commit size limits: scope, API rules, component structure, dead code, `console.log`, comments.
* The agent cannot click through the UI. It lists the **manual checks** the developer should do for this step (pages, flows, mobile/desktop, loading/empty/error states).

The independent AI `reviewer` is **not** part of this loop. Developers run it when they want a review (e.g. on the finished branch before opening the MR), via the `code-review` Skill.

## 4. Present the Step — Commit Gate (mandatory)

The agent presents, then **stops and waits**:

```md
### Step N/M — <commit message>

**Changed files:** <list, with one line on what changed in each>
**Validation:** yarn build ✅/❌ · eslint on changed files ✅/❌ (+ details)
**Please check manually:** <concrete steps in the app>
**Self-review notes:** <anything worth the developer's attention, or "none">
**Tech debt recorded:** <TD-NNN title, … (new or extended entries), or "none">
**Proposed commit:** `<type(scope): summary>` — files: <exact paths>
**Next:** step N+1 — <title>   (omit for the last / only step)

Approve to commit, or tell me what to change.
```

Rules for the gate:

* **Only an explicit approval counts** ("approved", "commit", "ok, commit it"). Silence, a question, or a partial comment is not approval.
* An approval covers **only this step**. It does not approve later steps.
* **Changes requested:** apply them inside the same step, re-validate, and present the step again.
* **Developer edited code during the gate:** re-read the diff. Include those edits in the step only if the developer says so.

## 5. Commit the Step

After approval:

* Commit **only the step's files, by explicit path**:

  ```sh
  git add <path> <path>              # new files must be added first
  git commit -m "<message>" -- <path> <path>
  ```

  The `-- <paths>` part matters. A plain `git commit` commits **everything in the index**, including files the developer staged themselves. With explicit paths, only the step's files are committed, and the developer's other staged or unstaged changes stay as they were. Never use `git add -A`, `git add .`, or `git commit -a`.
* If the step recorded tech debt, `docs/tech-debt.md` is one of the step's paths.
* If a step's file also contains changes the developer staged earlier (outside the step), say so at the commit gate. Committing the path commits the whole file.
* Commit with the proposed message, in the [commit format](./merge-requests.md#message-format) (adjusted if the step changed during review).
* Never amend, squash, rebase, or rewrite earlier commits unless the developer asks.
* **Do not push** and do not open a merge request unless the developer asks.

(In Claude Code, `git commit` and `git push` additionally require permission confirmation by project settings. That is intended as a second human check.)

## 6. Continue

Move to the next step and repeat from **2**. Re-state the step being started in one line, so the developer always knows where the work stands.

## 7. Finish

After the last step:

* a short summary of all commits (hash, message);
* the tech-debt entries recorded during the task (TD IDs), if any;
* the final validation state and the remaining manual checks;
* a draft **MR description** using the [template](./merge-requests.md#merge-request-description). For a Major part, include its Major MR and dependency;
* what could not be verified.

Push and MR creation happen only when the developer asks.

---

## Exceptions

* **The developer asks for no commits** ("just implement, I'll commit myself"): the agent implements, validates, and presents the result, and does not commit at all.
* **The developer asks to implement all steps before reviewing** ("do all steps, then show me"): the agent implements and validates every step, presents the whole result, and still **does not commit** until the developer approves. It then commits step by step as approved. If two steps change the same file, `git commit -- <paths>` cannot separate them, so the agent says so before implementing and implements and commits those steps one at a time.
* **Fixing MR review findings** (`mr-fix` Skill): the input is the MR's open AI finding threads, and each finding is one step. The commit gate is unchanged. Invoking that Skill is the developer's request to push the approved commits to the MR's source branch and reply on the threads after the MR's last step.
* **Review-only or explanation tasks** do not use this workflow.
