# Agentic Development Architecture

> **Status:** Active (foundation implemented; integrations planned)
> **Scope:** Shared AI-assisted development architecture, supported coding agents, canonical sources, agent-specific adapters, Skills, subagents, MCP integrations, validation, and maintenance rules.
> **Related:** [Docs index](../README.md), [Project Structure](../architecture/project-structure.md), [API and Data Fetching](../development/api-and-data-fetching.md), [Code Review](../quality/code-review.md), [Definition of Done](../quality/definition-of-done.md), [Merge Requests](../workflow/merge-requests.md)

> **Implementation status:** the foundation is implemented: root guidance, the two canonical Skills, the reviewer for both agents, Claude path-scoped rules, the reviewer guard hook, and the GitLab, Jira, and Figma MCP servers ([setup](./mcp-setup.md)). The Refactorer, the test writer, developer onboarding, and monthly knowledge sharing are still planned. See the [capability map](#shared-capability-map). Claude Code is the primary agent; Codex is supported with equivalent core workflows.

This repository provides a shared, team-wide AI-assisted engineering environment.

The project supports two primary coding agents:

* OpenAI Codex;
* Claude Code.

Developers may choose either agent for supported development workflows.

The goal is **not** to maintain two independent engineering systems.

Both agents must operate under the same project architecture, engineering standards, quality expectations, and canonical documentation while using the native capabilities of their respective platforms.

Conceptually:

```text
                         Repository
                             │
                    Shared Engineering Truth
                             │
              ┌──────────────┴──────────────┐
              ▼                             ▼
            Codex                        Claude Code
              │                             │
        Codex Adapter                 Claude Adapter
              │                             │
              └──────────────┬──────────────┘
                             ▼
                      Development Work
```

---

# Core Principle

The repository defines **one engineering system with multiple AI clients**.

The desired model is:

```text
Shared engineering behavior
            ↓
   ┌────────┴────────┐
   ▼                 ▼
Codex             Claude Code
```

not:

```text
Codex engineering rules
+
Claude engineering rules
```

Project-specific engineering truth must remain shared.

Agent-specific files should only contain configuration, execution behavior, platform adaptation, or capabilities that genuinely belong to that agent platform.

---

# Sources of Truth

Different kinds of information have different owners.

## Project Engineering Standards

```text
docs/
```

owns project-specific architecture, development standards, quality requirements, workflow rules, and operational documentation.

Examples include:

* project structure and page architecture;
* component standards (new `Base*` structure vs legacy `P*`);
* stores and composables;
* API and data fetching;
* JavaScript;
* code review;
* Definition of Done;
* deployment.

These documents are canonical regardless of which AI agent performs the work. `docs/README.md` is the entry point and routing table: agents start there and read only the documents relevant to the task.

Agent-specific configuration must reference these standards rather than duplicate them.

---

## Project Rules Root Guidance Must Surface

The root guidance files (`AGENTS.md` / `CLAUDE.md`) must stay short and mostly link to `docs/`. But the following rules are the ones agents most often get wrong, so the root guidance must **name them explicitly**, with a link to their canonical doc:

| Rule | Canonical doc |
| --- | --- |
| The app is a **Vue 3 + Vite SPA in plain JavaScript**. Not Nuxt, no SSR, no TypeScript. | [Project Structure](../architecture/project-structure.md), [Vue and Vite](../development/vue-and-vite.md) |
| Endpoints only in `services/`; consumed **only** as `.then().catch().finally()`. No `async/await` + `try/catch` around service calls. | [API and Data Fetching](../development/api-and-data-fetching.md#the-two-mandatory-rules) |
| New UI uses `global/` `Base*`, `common/`, `template/`. Never create new `P*` components. Reuse/extend before creating. | [Project Structure → Component Structure](../architecture/project-structure.md#component-structure) |
| Pages own requests; components receive props and emit. | [Page Architecture](../architecture/page-architecture.md) |
| Never commit without the developer's approval of that step; each step of the developer's input is one commit; respect commit/MR size limits; large work goes through `Major` stacked MRs. | [Implementation Workflow](../workflow/implementation-workflow.md), [Merge Requests](../workflow/merge-requests.md) |
| Legacy code is not precedent; no unrelated refactors. | [Code Quality](../quality/code-quality.md) |

---

## Shared Agentic Architecture

```text
docs/ai/agentic-architecture.md
```

owns the architecture of the repository's AI-assisted development environment.

It defines:

* supported coding agents;
* shared versus platform-specific responsibilities;
* current shared capabilities;
* agent adapter boundaries;
* how new AI capabilities are introduced;
* how equivalent capabilities are maintained across agents;
* how the agentic architecture itself is validated and evolved.

This document does **not** replace engineering standards in the rest of `docs/`.

---

## Repository Implementation

The current repository defines:

* what is already implemented;
* active patterns;
* actual file structure;
* current dependencies;
* current agent integration files.

Existing implementation is evidence of current state, but it does not override newer canonical project standards.

---

## Agent Platform Documentation

Current official platform documentation owns version-sensitive facts about the AI tooling itself.

Examples include:

```text
Codex documentation
→ Codex configuration, Skills, agents, MCP, native capabilities

Claude Code documentation
→ CLAUDE.md behavior, settings, Skills, subagents, MCP, permissions
```

Do not permanently encode unverified assumptions about an agent platform into the project architecture.

When agent-platform syntax or behavior may have changed, verify it against current official documentation.

---

# Shared Architecture vs Agent Adapters

The agentic system is intentionally divided into:

```text
Shared Architecture
        +
Agent-Specific Adapters
```

## Shared Architecture

Shared artifacts describe project truth and reusable engineering behavior.

Shared sources:

```text
docs/
AGENTS.md
.agents/skills/
```

where appropriate.

These sources should be reused by both agent environments whenever their platforms allow it cleanly.

---

## Codex Adapter

The Codex adapter consists of:

```text
AGENTS.md                      shared root guidance (read natively by Codex)
.codex/
├── config.toml                [agents] limits + gitlab / mcp-atlassian / figma MCP servers; loaded only for trusted projects
└── agents/
    └── reviewer.toml          custom reviewer agent

.agents/
└── skills/
    ├── code-review/
    │   └── SKILL.md
    ├── implement-feature/
    │   └── SKILL.md
    ├── mr-review/
    │   └── SKILL.md           batch MR review: one reviewer per open MR in parallel, posts a summary note + one resolvable thread per finding
    └── mr-fix/
        └── SKILL.md           fixes the open finding threads on MRs assigned to the developer, replies, resolves, labels
```

Responsibilities include:

* Codex project behavior;
* Codex subagent configuration;
* Codex-native execution configuration;
* access to canonical Skills;
* Codex MCP configuration.

Do not place general project engineering standards inside `.codex/`.

Codex-specific constraints (verified against the current Codex docs):

* Repo Skills are discovered from `.agents/skills/<name>/SKILL.md`. Only `name` and `description` frontmatter are relied on.
* Custom agent files ignore `sandbox_mode`, because subagents inherit the parent session's sandbox and approvals. The Codex reviewer is therefore read-only **by instruction**. For a hard guarantee, run reviews in a read-only session (`codex --sandbox read-only`).
* Codex does not read `CLAUDE.md`. That is intended, since `CLAUDE.md` only imports `AGENTS.md` and adds Claude-specific execution notes.

---

## Claude Code Adapter

The Claude Code adapter consists of:

```text
CLAUDE.md                      @AGENTS.md import + Claude-native execution notes

.claude/
├── settings.json              shared permissions (allow / ask / deny), enabled project MCP servers
├── agents/
│   └── reviewer.md            read-only reviewer: tool allowlist + PreToolUse guard hook
├── hooks/
│   └── reviewer-readonly-guard.mjs   allows only read-only Bash commands inside the reviewer
├── rules/                     path-scoped pointers to canonical docs (loaded when matching files are touched)
│   ├── api-and-services.md
│   ├── pages-and-routing.md
│   ├── components.md
│   ├── icons.md
│   ├── state-and-composables.md
│   └── agentic-setup.md
└── skills/
    ├── code-review/
    │   └── SKILL.md           context: fork + agent: reviewer → runs inside the reviewer subagent
    ├── implement-feature/
    │   └── SKILL.md           thin adapter to the canonical Skill
    ├── mr-review/
    │   └── SKILL.md           main-conversation coordinator; spawns reviewer subagents in the background; manual invocation only
    └── mr-fix/
        └── SKILL.md           thin adapter; main conversation, one MR at a time, commit gate per finding; manual invocation only

.mcp.json                      gitlab (@zereight/mcp-gitlab) + mcp-atlassian (Jira DC), tokens from env vars; figma (remote, OAuth)
```

Personal files are git-ignored and never committed: `.claude/settings.local.json`, `CLAUDE.local.md`.

Claude Code reuses the shared project architecture rather than recreating it.

`CLAUDE.md` imports or references shared root guidance where supported.

Claude-specific Skills should act as native entry points/adapters to canonical shared procedures rather than creating a second independent set of development rules.

Path-scoped rules in `.claude/rules/` are a Claude-only enhancement. Each one only **points** to a canonical doc (with at most a one-line reminder of the mandatory rule). Codex gets the same pointers from the "Non-negotiable project rules" table in `AGENTS.md`. Never put a standard in a rule file that does not exist in `docs/`.

Do not place general project engineering standards inside `.claude/`.

---

# Behavioral Parity

Codex and Claude Code should provide equivalent core engineering capabilities where practical.

However:

> Behavioral parity does not require identical implementation.

Each platform may use its native mechanisms.

For example:

```text
Capability          Codex                     Claude Code
----------------------------------------------------------------
Root guidance       AGENTS.md                 CLAUDE.md / shared import
Review role         Codex reviewer agent      Claude reviewer subagent
Review procedure    shared Skill              shared Skill via Claude entry
Feature workflow    shared Skill              shared Skill via Claude entry
MCP                  Codex MCP config          Claude MCP config
Permissions          Codex sandbox/config      Claude permissions/tools
```

Do not force one platform to imitate another when a more appropriate native mechanism exists.

---

# Platform-Specific Enhancements

Shared capabilities are the baseline, not the maximum.

Codex or Claude Code may use platform-specific features when they improve development quality.

For example, one platform may provide a stronger native mechanism for:

* permissions;
* hooks;
* planning;
* long-running goals;
* subagent orchestration;
* browser interaction;
* context management.

Platform-specific enhancements are allowed when:

1. they do not contradict project standards;
2. they do not make shared engineering behavior dependent on that feature;
3. equivalent core workflows remain available to developers using the other supported agent;
4. their platform-specific nature is clear.

---

# Canonical Skill Procedures

Reusable engineering workflows should have one canonical procedure whenever possible.

Planned canonical Skills:

```text
.agents/skills/code-review/SKILL.md
.agents/skills/implement-feature/SKILL.md
```

These procedures define **how the repository expects the workflow to be performed**.

Agent-specific Skill files may exist as adapters/entry points when required by the platform.

Do not fork a canonical Skill into independent Codex and Claude implementations unless a platform limitation makes that unavoidable.

When agent-specific adaptation is required:

```text
Canonical Skill
      ↓
Platform Adapter
      ↓
Agent Execution
```

The adapter should contain only the minimum platform-specific information necessary.

---

# Implement Feature Workflow

Both supported agents should provide the same core implementation behavior.

Conceptually:

```text
Task Requirements
      ↓
Relevant Project Docs (via docs/README.md routing table)
      ↓
Existing Repository Patterns (new structure first; legacy only as context)
      ↓
Design Context when available
      ↓
Framework Knowledge when needed
      ↓
Developer's input: task / description / Jira task / plan (planning is the developer's choice, e.g. plan mode)
      ↓
Steps = the input's steps (none → one step); too large → say so, developer decides
      ↓
Per step: implement → validate (yarn build, yarn eslint <changed files>) → self-review
          → COMMIT GATE: developer approves → commit only that step's files
      ↓
Finish: commit summary, remaining manual checks, MR description draft (push/MR only on request)
```

The step loop and the commit gate are defined canonically in [AI-Assisted Implementation Workflow](../workflow/implementation-workflow.md). The implementation Skill does not plan. For work too large for one MR, the developer plans it with the [`Major` stacked-MR workflow](../workflow/merge-requests.md#major-tasks-stacked-merge-requests) and gives the agent **one part at a time**.

The canonical implementation procedure is defined by the shared `implement-feature` Skill.

Agent-specific configuration should not redefine project architecture or API/data-fetching conventions.

---

# Code Review Workflow

AI Code Review is a pre-human-review quality gate.

Both agents should support:

```text
Developer Change
      ↓
AI Code Review
      ↓
Developer Fixes
      ↓
Merge Request
      ↓
Human Review
```

The AI review workflow must:

* establish the correct review target;
* inspect the effective diff;
* trace the complete affected flow;
* read relevant canonical project documentation;
* check the change against the [project-specific review checklist](../quality/code-review.md#project-specific-review-checklist), including commit and MR size limits;
* report evidence-backed findings;
* distinguish defects from validation gaps;
* avoid preference-only comments;
* remain read-only;
* never be presented as human approval.

The canonical review procedure lives in:

```text
.agents/skills/code-review/SKILL.md
```

The platform-specific reviewer defines **who performs the review**.

The Skill defines **how review is performed**.

## Batch MR Review

`.agents/skills/mr-review/SKILL.md` runs the same review over every open MR (or a given list) and posts the results:

```text
Coordinator (main conversation)
├── list open MRs (GitLab read tools); skip drafts (unless --include-drafts),
│     Base/Major-labeled MRs that open MRs still target, and MRs already reviewed at their head SHA
├── one git fetch: target branches + refs/merge-requests/<iid>/head → origin/mr/<iid>
├── spawn one reviewer per MR in parallel (waves of ≤ 10), each following code-review
│     reviewers read MR code from git objects only: no fetch, checkout, or worktree
├── post each report verbatim, split into:
│     a summary note (marker <!-- ai-review head=<sha> -->)
│     + one resolvable thread per finding (marker <!-- ai-review-finding head=<sha> id=F<n> severity=<s> -->)
├── remove the `Agentic Review (DONE)` label when new finding threads were posted
└── wait for all, then summarize per MR
```

Design choices:

* The coordinator spawns the `reviewer` directly instead of invoking `code-review` per MR. The reviewer already follows the canonical procedure, and a wrapper layer only adds cost and nesting.
* The reviewers stay read-only. Only the coordinator writes to GitLab, and invoking the Skill is the developer's explicit request for those notes and threads. In Claude Code each write still asks for permission.
* Findings are posted as separate resolvable threads (no diff position, the file and line are in the text), so the author, a reviewer, or `mr-fix` can reply to and resolve each one. The markers are a contract between the two Skills: a finding is identified by its GitLab discussion ID (`F<n>` restarts on every review), `mr-fix` replies with `<!-- ai-fix commit=<sha>|status=unchanged discussion=<id> -->`, and `mr-fix` skips a thread whose latest note is a `status=unchanged` reply as already answered. A re-review gets the MR's open finding threads in its brief, so it does not post the same finding again.
* Concurrency: Codex `max_concurrent_threads_per_session = 10` (`.codex/config.toml`); Claude Code allows 20 concurrent subagents by default (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`).
* `yarn build` is not run per MR, because it would build the working tree rather than the MR head. Reviews report it as a validation gap.

## Batch MR Fix

`.agents/skills/mr-fix/SKILL.md` is the step after the batch review. It is the [implementation workflow](../workflow/implementation-workflow.md) in fix mode, so the input is the finding threads instead of a task:

```text
Developer (main conversation, sequential, one MR at a time)
├── select open MRs assigned to the developer with unresolved finding threads
│     and without the `Agentic Review (DONE)` label
├── per MR: clean tree required → switch to the source branch (fast-forward only)
├── triage each thread (fix / already fixed / not changed by request / disputed / needs input)
├── one finding = one step = one commit, each through the normal commit gate
├── push (never force) → reply in each thread (marker <!-- ai-fix ... -->, signed)
│     → resolve fixed threads → add `Agentic Review (DONE)` when every thread is answered
└── return to the developer's branch, summarize per MR
```

Design choices:

* No subagents and no parallelism: every commit needs the developer's approval, and all MRs share one working tree.
* Invoking the Skill is the developer's explicit request to switch branches, push the approved commits, reply, resolve, and label. It never approves, merges, rebases, or force-pushes.
* The label closes the fix cycle for the current findings. `mr-review` removes it whenever it posts new finding threads, which reopens the cycle.
* Threads the developer decides not to change get a reply and stay unresolved for the human reviewer.

---

# Reviewer Mapping

Review architecture:

```text
                       Code Review Skill
                              │
                    canonical procedure
                              │
             ┌────────────────┴────────────────┐
             ▼                                 ▼
     Codex Reviewer                    Claude Reviewer
     reviewer.toml                     reviewer.md
```

Both reviewer implementations should remain:

* review-focused;
* evidence-driven;
* non-mutating;
* bounded in responsibility.

Their platform configuration may differ.

Current enforcement differs by platform:

| | Claude Code | Codex |
| --- | --- | --- |
| Entry point | `/code-review` Skill (`context: fork`, `agent: reviewer`) or Agent tool `subagent_type: reviewer` | reviewer custom agent |
| No edit tools | ✅ `tools` allowlist (Read, Grep, Glob, Bash, WebFetch, GitLab/Jira **read** tools) | ❌ not configurable per agent |
| Only read-only shell commands run | ✅ allow-list `PreToolUse` hook `reviewer-readonly-guard.mjs` | ⚠️ instructions only (or run the session with `--sandbox read-only`) |
| Sees parent conversation | ❌ (pass target + acceptance criteria) | depends on spawn context |
| Windows | needs Git for Windows: the guard runs in exec form (`node`) on every OS, accepts the Bash tool only, and blocks PowerShell calls | no platform-specific setting (instructions only) |

The reviewing behavior and report format stay equivalent because both follow the same canonical Skill.

---

# MCP Integrations

MCP integrations provide external knowledge or context.

MCP does not replace project documentation.

The source relationship is:

```text
Project Docs
→ how THIS project works

Repository
→ what THIS project currently contains

MCP
→ external/current provider knowledge
```

Agent workflows should use MCP selectively when it materially improves correctness.

Do not require every MCP server to be consulted for every task.

---

# Library Documentation

No documentation MCP is configured. Context7 was evaluated and dropped, because the team cannot use paid keys and the keyless tier is rate-limited. There is no official Vue or Vite MCP server.

Agents use the **official docs for the installed versions** instead (`package.json`):

| Library | Docs |
| --- | --- |
| Vue 3.5 | `vuejs.org` (`vuejs.org/llms.txt`) |
| Vue Router 4 | `router.vuejs.org` (`/llms.txt`) |
| Pinia 2 | `pinia.vuejs.org` |
| Vite 5 | `v5.vite.dev` |
| VueUse | `vueuse.org` |
| Tailwind CSS 3 | `v3.tailwindcss.com` (not v4 docs) |
| DaisyUI 4 | `v4.daisyui.com` (not v5 docs) |

In Claude Code these domains are pre-approved for `WebFetch` in `.claude/settings.json`, and the reviewer has `WebFetch`.

Project docs remain authoritative for how this repository uses these tools, unless technically incompatible.

A free community option, Vue Docs MCP (`https://mcp.vue-mcp.org/mcp`, no key; Vue, Router, Pinia, Vite, VueUse), can be reconsidered later. It is a small, non-official project.

---

# Design Context — Figma

Figma integration is implemented with Figma's official remote MCP server (`https://mcp.figma.com/mcp`, OAuth with the shared team design account, no desktop app). It is **read-only** for the team: Claude Code pre-approves eight read tools and denies the canvas write tools in `.claude/settings.json`, and Codex exposes only the same eight read tools (`enabled_tools`). Setup and permissions: [MCP Setup](./mcp-setup.md).

The flow:

```text
Task / Jira issue with a Figma frame link
+
Figma design context (only the linked nodes, within the call budget)
+
Project Documentation
+
Repository
        ↓
Implement Feature
```

How agents use it is owned by [Figma Design Context](../development/figma.md): the two Figma files (the only place their links live), the call budget, and the design-to-code rules.

Design decisions:

* **Conditional.** A task without a Figma link makes no Figma call and does not fail because the integration exists.
* **Call budget.** Figma rate-limits read calls per account. The whole team signs in with one Professional-plan account with a Full seat (200 calls per day, 10 per minute), so the limit is shared. Agents use the read tools that give an accurate result, only on linked nodes, and never re-read a node. `whoami` is exempt from the limit and confirms the team account before the first read.
* **No file links in configuration.** The server is account-scoped. When a Figma file moves, only the table in `docs/development/figma.md` changes.
* **Code design system first.** The Figma library is ahead of the code. Until the future [Refactorer](#future-refactorer) syncs them, agents build with the existing components and tokens and report differences instead of changing shared code.
* **Reviewer.** The Claude reviewer has no Figma tools (`tools` allowlist). The Codex reviewer is told not to call them, because Codex subagents inherit the session's MCP servers.

---

# Future Task Context — Jira

Jira integration (`jira.paystar.ir`, Data Center) is implemented with the community `mcp-atlassian` server (Jira toolsets only, no Confluence), because Atlassian's official MCP supports Cloud only. Setup and permissions: [MCP Setup](./mcp-setup.md).

Its purpose is to provide authoritative task context such as:

* task description;
* acceptance criteria;
* relevant metadata;
* linked design/context when available.

Conceptually:

```text
Jira Task
+
Figma
+
Project Docs
+
Repository
        ↓
Agent
```

The task remains the requested outcome.

Project Docs remain the engineering constraints.

Jira integration should be implemented for both supported agent environments when introduced, unless an explicit architecture decision states otherwise.

---

# Future Repository/MR Context — GitLab

GitLab integration is implemented with `@zereight/mcp-gitlab` (`core` + `merge_requests` toolsets, delete tools hidden, merge/approve/rebase removed). The official GitLab MCP endpoint (`/api/v4/mcp`, GitLab ≥ 19.5) can replace it once our GitLab version is confirmed. Setup and permissions: [MCP Setup](./mcp-setup.md).

One important objective is improving Code Review context.

Without Merge Request integration, reviewers may need to infer:

* base branch;
* source branch;
* commit scope;
* effective diff.

With GitLab context:

```text
Merge Request
├── source branch
├── target branch
├── commits
├── description
├── diff
└── supported discussion/context
```

the Merge Request target should normally become authoritative review context.

GitLab integration should not change the canonical Code Review procedure unnecessarily; it should improve the evidence available to that procedure.

GitLab integration (`git.paystar.ir`) should also support the [MR workflow](../workflow/merge-requests.md):

* open MRs with the correct target branch (`paystar-dev`, the `major/*` branch, or the previous part in a stack), label, and description template;
* keep a Major MR's parts checklist up to date;
* check commit and MR sizes against the limits before review is requested;
* never merge a Major MR into `paystar-dev`. That is reserved for the team lead.

Open questions for this integration are tracked in the [tech-debt list](../tech-debt.md): GitLab edition / MR dependencies and auto-retargeting (TD-088), staging branches (TD-078).

---

# Shared Capability Map

Current and planned capabilities should be tracked conceptually as:

| Capability                   | Codex      | Claude Code              | Shared Source                       | Repo status |
| ---------------------------- | ---------- | ------------------------ | ----------------------------------- | ----------- |
| Project engineering guidance | Foundation | Foundation                  | `docs/`                             | ✅ implemented |
| Root agent guidance          | Foundation | Foundation                  | `AGENTS.md` / Claude shared import  | ✅ implemented |
| Implement Feature            | Foundation | Foundation                  | canonical `implement-feature` Skill | ✅ implemented |
| Code Review                  | Foundation | Foundation                  | canonical `code-review` Skill       | ✅ implemented |
| Batch MR review + MR notes   | Foundation | Foundation                  | canonical `mr-review` Skill | ✅ implemented (Codex side not yet run end to end) |
| Batch MR fix + thread replies | Foundation | Foundation                 | canonical `mr-fix` Skill | ✅ implemented (not yet run end to end on either agent) |
| Specialized Reviewer         | Foundation | Foundation                  | platform-specific agent adapters    | ✅ implemented |
| Library docs                 | Foundation | Foundation                  | official versioned docs (no MCP)    | ✅ implemented |
| GitLab MR context            | Foundation | Foundation                  | `gitlab` MCP (`@zereight/mcp-gitlab`) | ✅ implemented (per-developer token) |
| Jira task context            | Foundation | Foundation               | `mcp-atlassian` (Jira DC; Atlassian's MCP is Cloud-only) | ✅ implemented (per-developer token, needs `uv`) |
| Figma design context         | Foundation | Foundation               | `figma` MCP (Figma remote server, read-only) + `docs/development/figma.md` | ✅ implemented (shared team Pro account, shared call budget) |
| Refactoring workflow         | Future     | Future where applicable  | canonical `refactor` Skill + read-only analysis sub-agent | 🔜 planned after foundation ([scope](#future-refactorer)) |
| Test writing (unit + E2E)    | Future     | Future                   | canonical `write-tests` Skill + `test-writer` sub-agent; structure in `quality/testing.md` (still to write) | 🔜 planned ([scope](#future-test-writer)) |
| Developer onboarding         | Future     | Future                   | canonical `onboarding` Skill; knowledge in `docs/` (product and systems docs still to write) | 🔜 planned ([scope](#future-onboarding)) |
| Knowledge sharing            | Future     | Future                   | canonical `knowledge-sharing` Skill + monthly digests | 🔜 planned ([scope](#future-knowledge-sharing)) |

Update this map when major capabilities are introduced or removed.

---

# Agentic Architecture Change Protocol

Any change to the repository's AI-assisted development architecture must begin by reading this document.

Examples include:

* adding an MCP;
* adding a Skill;
* adding a subagent;
* changing review behavior;
* changing implementation workflow;
* changing shared agent guidance;
* introducing hooks or permissions;
* changing how agent platforms share canonical procedures.

For each proposed change:

## 1. Classify the Change

Determine whether the change is:

```text
Shared capability
Platform-specific capability
Shared architecture change
Platform-specific implementation detail
```

Do not modify both platforms automatically when the change is genuinely platform-specific.

Do not modify only one platform when the change is intended to be a shared engineering capability.

---

## 2. Identify the Canonical Owner

Before creating a file or rule, determine where the truth belongs.

Examples:

```text
Engineering standard
→ docs/

Shared agentic architecture
→ docs/ai/

Reusable development workflow
→ canonical Skill

Codex implementation
→ Codex adapter

Claude implementation
→ Claude adapter
```

Avoid duplication.

---

## 3. Assess Both Supported Agents

For a shared capability, explicitly evaluate:

```text
How does Codex support this?
How does Claude Code support this?
```

Equivalent behavior may require different native implementation.

Do not blindly copy configuration syntax between platforms.

---

## 4. Verify Current Platform Behavior

When implementation depends on agent-platform configuration or syntax, consult the current official documentation for the affected platform.

The shared architecture document exists to avoid rediscovering project intent.

It does **not** eliminate the need to verify version-sensitive platform syntax.

---

## 5. Implement the Smallest Coherent Change

Avoid adding agent files purely for symmetry.

Prefer:

```text
one shared source
+
minimal platform adapters
```

over duplicated platform-specific procedures.

---

## 6. Validate Both Sides

When a shared capability changes, validate all affected agent implementations.

Examples:

```text
Skill discovery
Subagent delegation
Read-only restrictions
MCP connectivity
Project instruction discovery
Canonical doc routing
Feature implementation
Code review output
```

Do not claim cross-agent parity without testing both affected environments.

---

## 7. Update This Document

Update this document when the architecture, capability map, ownership model, or cross-agent workflow changes materially.

Do not update it for insignificant implementation details that do not affect the architecture.

---

# Configuration Scope

Shared team configuration should be repository-scoped and version-controlled when appropriate.

Personal configuration must remain personal.

Examples of personal/local concerns include:

* model choice;
* reasoning/effort preferences;
* theme/UI preferences;
* personal credentials;
* machine-specific configuration;
* temporary experimentation.

Do not commit:

* access tokens;
* API keys;
* secrets;
* personal credentials.

Agent-platform-specific local files should remain ignored according to their platform requirements.

---

# Repository Trust and Onboarding

Some agent platforms require developers to trust the repository/workspace before project-level permissions or integrations become active.

Agent onboarding documentation should mention any required one-time trust/approval step.

A developer should not assume a committed agent configuration is active until the relevant platform has loaded and trusted the project.

Future onboarding documentation should cover:

```text
Clone repository
↓
Install/open preferred agent
↓
Trust project when required
↓
Verify project guidance
↓
Verify Skills
↓
Verify required MCP integrations
↓
Begin development
```

The planned [onboarding Skill](#future-onboarding) walks new developers through this flow in its systems module.

---

# Agentic Validation

Agentic infrastructure changes require validation just like application code.

Relevant validation may include:

* configuration syntax;
* Skill discovery;
* canonical Skill loading;
* subagent discovery;
* correct tool permissions;
* read-only enforcement;
* MCP connectivity;
* project documentation routing;
* implementation workflow;
* review workflow;
* absence of unintended repository changes;
* lint/format validation for committed configuration files.

Report limitations explicitly.

Do not treat successful file creation as proof that an agent integration works.

---

# Avoid Unnecessary Complexity

Do not introduce new agents, Skills, MCP servers, hooks, or orchestration layers merely because the platform supports them.

Add a new capability when it solves a real repeated development or quality problem.

Prefer:

```text
simple
predictable
shared
testable
```

over sophisticated orchestration without demonstrated value.

---

# Future Refactorer

A dedicated refactoring capability is planned after the initial agentic platform is stable.

It is not part of the immediate foundation.

It owns work that changes structure without changing behavior and that must be done as its own planned work, not inside a feature:

* **Code refactoring:** controlled restructuring against current project standards, and structural cleanup done as dedicated work rather than incidental feature changes.
* **Legacy modernization:** legacy `P*` → `Base*` components, legacy form inputs → `BaseForm`, and legacy API flows → the Promise-chain standard.
* **Design system:** merging near-duplicate components, aligning tokens and base classes with [Design System](../development/design-system.md), and syncing the design system between the Figma library and the code, item by item and in both directions, so whichever side is correct wins. It reads Figma with the read-only tools ([Figma Design Context](../development/figma.md)). The designers make changes on the Figma side, because the team's Figma access stays read-only.
* **Migrations:** dependency and tooling upgrades (for example Tailwind CSS 3 → 4 or DaisyUI 4 → 5) and asset migrations (for example icon `.vue` components → `.svg` files).
* **JavaScript → TypeScript**, **only if** the team decides to adopt TypeScript. The project is plain JavaScript today, and "no TypeScript" is one of the [rules root guidance must surface](#project-rules-root-guidance-must-surface), so adopting it needs an explicit team decision and a docs change first.
* **Preparatory refactoring:** when a feature needs a refactor first, the refactor is its own commit or MR before the feature, never mixed into the feature diff.

Planned shape (Skill + sub-agent):

```text
.agents/skills/refactor/SKILL.md     canonical procedure, shared with Codex
        +
read-only analysis sub-agent         inventory and impact analysis: usages, contracts, risk
        ↓
main conversation                    edits one approved step at a time
```

Planned procedure:

1. **Scope.** The developer names the target (a component family, a page, a migration). Invoking the Refactorer is the developer's request for an inventory and a plan. Nothing changes before the developer approves the plan.
2. **Inventory.** The sub-agent maps every usage and contract (props, events, slots, call sites, styling, RTL and mobile behavior) and the risks.
3. **Plan.** Steps fit the commit and MR limits. Work beyond one MR uses the [`Major` stacked-MR workflow](../workflow/merge-requests.md#major-tasks-stacked-merge-requests) and the `refactor/` branch prefix.
4. **Execute.** Each step follows the [implementation workflow](../workflow/implementation-workflow.md) unchanged: implement, validate, self-review, commit gate.
5. **Verify behavior.** There is no automated test suite, so each step lists before/after manual checks of the affected flows and states. Once a testing standard exists, tests that pin the current behavior come before the refactor.
6. **Close.** Update the canonical doc whose content changed (for example the component status in the design-system catalog), and delete legacy code once nothing uses it.

A behavior change found during a refactor is reported to the developer, not fixed silently inside the refactor.

Normal feature implementation must not opportunistically perform broad unrelated refactors.

Recommended rollout:

1. **First slice:** a narrow `migrate-component` Skill (`P*` → `Base*` for one page) ships before the full Refactorer and shows whether the procedure works.
2. **Tests before large migrations:** before the first migration that spans many pages or shared logic, create the planned testing standard (`quality/testing.md`, listed under Planned Documentation in the [docs index](../README.md)) and cover the pure logic the migration touches, with the [test writer](#future-test-writer) once it exists. Manual checks alone are not enough at that scale.
3. **Full Refactorer:** the `refactor` Skill and the analysis sub-agent, once the first slice has been used on real pages.

When introduced, the Refactorer should be evaluated as a shared capability and adapted appropriately for each supported agent platform. Open questions are tracked in the local tech-debt list.

---

# Future Test Writer

A test-writing capability is planned so the team can cover every section of the panel with unit and end-to-end (E2E) tests, one section at a time.

The developer gives a prompt that names a **section** (for example settlements, transactions, or a single page, component, composable, or store) and a **scope** (unit, E2E, or both, and optionally the flows to cover). The capability then writes the tests in the project's test structure, runs them, and reports the result.

Prerequisite: the repository has no test tooling and no testing standard today. The test structure is defined later in `quality/testing.md` (listed under Planned Documentation in the [docs index](../README.md)). The Skill only follows that standard and never invents its own conventions. The standard must settle at least:

* **Tools:** the unit and component runner and the E2E runner. Adding them changes dependencies, so it is a team decision and its own MR.
* **Structure:** where test files live, file naming, and how specs are grouped per panel section.
* **What each level covers:** unit tests for pure logic (`utils/`, composables, stores, service function shape) and components (props, emits, slots); E2E tests for user flows per section (happy path, loading, empty, error, validation, permissions).
* **Backend and auth:** how E2E tests get data (mocked API responses or a test environment) and how they log in (test accounts, tokens), with no real credentials in the repository.
* **Selectors:** how tests find elements in a Persian RTL UI without depending on translated text (for example roles or `data-testid`).
* **Commands and CI:** the Yarn scripts that run one file or one section, and whether a GitLab CI job runs them.

Planned shape (Skill + sub-agent):

```text
.agents/skills/write-tests/SKILL.md  canonical procedure, shared with Codex
.claude/skills/write-tests/SKILL.md  thin Claude entry point
        +
test-writer sub-agent                writes and runs the approved tests; may edit test files only
        ↓
main conversation                    plan approval, report, commit gate
```

The `test-writer` sub-agent has the same split as the [reviewer](#reviewer-mapping): `.claude/agents/test-writer.md` for Claude Code and `.codex/agents/test-writer.toml` for Codex. On Claude Code a `PreToolUse` hook limits its writes to test paths, as the reviewer guard limits the reviewer to read-only commands. On Codex the same limit is instructions only.

Planned procedure:

1. **Scope.** The developer names the section and the scope. Invoking the Skill is the developer's request for a test plan. Nothing is written before the developer approves the plan.
2. **Inventory.** Map the section: its route and permissions, page, components, services, stores, composables, and the states each flow can reach.
3. **Plan.** List the test cases per level and the files to create. The plan fits the commit and MR limits. A whole-panel effort runs one section per MR, and work beyond one MR uses the [`Major` stacked-MR workflow](../workflow/merge-requests.md#major-tasks-stacked-merge-requests).
4. **Write.** The sub-agent writes the approved tests in the structure from `quality/testing.md`. It changes test files only. When a section is hard to test without a source change (for example a missing `data-testid` or a function that is not exported), it reports the change instead of making it, and that change becomes its own approved step.
5. **Run.** The sub-agent runs only the new or changed tests with the commands the standard defines, and reruns failures once to detect flaky tests.
6. **Report.** For each file: the cases, pass or fail, and for each failure whether the cause is the test, the application, or the environment. It also lists the cases it could not cover and why.
7. **Commit gate.** Each step follows the [implementation workflow](../workflow/implementation-workflow.md) unchanged: present, wait for explicit approval, commit.

A failing test that shows a real application bug is reported to the developer, not fixed inside the test task. The test is never weakened to make it pass. How a known bug is recorded (for example a skipped test that links its tech-debt entry) is defined in the standard.

The test writer is also the tool for the Refactorer's [tests-before-large-migrations step](#future-refactorer): tests that pin the current behavior come before the refactor.

Recommended rollout:

1. **Standard first:** the team chooses the tools, adds them by MR, and writes `quality/testing.md`.
2. **First slice:** unit tests for the pure logic of one section, written with the Skill, to check the procedure and the standard.
3. **E2E foundation:** decide backend data and auth for E2E, then cover one critical flow end to end.
4. **Section by section:** cover the remaining sections, one MR each, and track which sections are covered.

When introduced, the test writer should be evaluated as a shared capability and adapted appropriately for each supported agent platform. Open questions are tracked in the local tech-debt list.

---

# Future Onboarding

A read-only onboarding Skill is planned. Its only job is to onboard a new developer to the codebase, the product, and the systems around it.

```text
.agents/skills/onboarding/SKILL.md   canonical procedure, shared with Codex
.claude/skills/onboarding/SKILL.md   thin Claude entry point
```

Planned modules:

* **Product:** what the merchant panel does (gateways, transactions, settlements, users, tickets), who uses it, the main user flows, and the domain vocabulary.
* **Codebase:** the stack, `src/` ownership, the new structure vs legacy `P*`, page architecture, the API rules, and how to find the right doc for a task through `docs/README.md`.
* **Systems:** environments and deployment, the backend APIs the panel calls, GitLab, Jira, Figma, and the agent setup ([trust and verification flow](#repository-trust-and-onboarding), [MCP Setup](./mcp-setup.md)).
* **Team workflow:** the implementation workflow with its commit gates, MR size limits and `Major` tasks, code review, and the Definition of Done.

How it works:

* It guides instead of lecturing: it asks about the developer's background, goes through one module at a time, opens real files as examples (new structure first), and checks understanding with short questions.
* It ends with a suggested first small task or a guided read of a recent merged MR.
* It is read-only: no edits, commits, or GitLab/Jira writes. It may read GitLab and Jira to show real examples.
* The Skill holds the curriculum (order, questions, exercises). The knowledge stays in `docs/`. When a fact is missing from `docs/`, the Skill says so instead of guessing, and the gap becomes a docs task.

Prerequisite: product and systems knowledge has no canonical owner today. `docs/` covers engineering, and the README has one line about the product. That content needs a home in `docs/` (for example a product overview with a domain glossary, and a systems page) before the Skill can teach it.

Claude Code can also share an `ONBOARDING.md` guide as a link that teammates open in Claude Code. Evaluate it as a Claude-only enhancement on top of the shared Skill (verify against current Claude Code docs first). Codex users must get the same onboarding from the shared Skill.

---

# Future Knowledge Sharing

A monthly knowledge-sharing capability is planned: the challenges and knowledge gained on tasks are collected each month and shared with the whole team in a fixed structure.

It has two parts:

* **A monthly digest (the store):** one file per month, for example `docs/knowledge/<YYYY-MM>.md`, with a fixed template:
  * challenges and how they were solved, with MR and Jira links;
  * lessons and gotchas (backend contract surprises, library behavior, RTL and browser issues);
  * decisions and their reasons;
  * findings that keep coming back in AI and human reviews;
  * tech debt discovered;
  * proposed doc changes.
* **A Skill (the procedure):** `.agents/skills/knowledge-sharing/SKILL.md`, shared with Codex, with a thin Claude entry point. It drafts the month's digest from the month's merged MRs, MR discussions, and done Jira issues (GitLab and Jira **read** tools). The developer edits the draft, and it lands through a normal MR. Posting it anywhere else happens only on explicit request.

Capture happens during the work, not from memory at the end of the month. Proposed: an optional *Challenges and learnings* section in the MR description template ([Merge Requests](../workflow/merge-requests.md)), which the Skill harvests. Every task already ends in an MR, so this adds no extra files or commits.

**A digest is history, not a standard.** Agents do not treat the digests as a rule source. A lesson that should change how the team works is promoted to its canonical doc in `docs/` through an MR, and the digest links to that change. This keeps one owner per rule ([Documentation Rules](../README.md#documentation-rules)).

The [onboarding Skill](#future-onboarding) reads the recent digests to show new developers what changed lately and what the current gotchas are.

No dedicated sub-agent is planned. Add one only if harvesting a month of MRs proves too large for one session. Open questions (location, language, owner, delivery) are tracked in the local tech-debt list.

---

# Architecture Summary

The agentic architecture is:

```text
                       PROJECT
                          │
             ┌────────────┴────────────┐
             │                         │
        Engineering Truth        Agentic Architecture
             │                         │
           docs/**             docs/ai/**
             │                         │
             └────────────┬────────────┘
                          ▼
                    Shared Guidance
                          │
             ┌────────────┴────────────┐
             ▼                         ▼
          Codex                     Claude
             │                         │
     Codex-native adapter       Claude-native adapter
             │                         │
             └────────────┬────────────┘
                          ▼
                 Shared Engineering
                       Workflows
```

The governing principles are:

1. Maintain one shared engineering system.
2. Keep project standards in canonical project documentation.
3. Keep reusable workflow procedures canonical whenever possible.
4. Use minimal native adapters for Codex and Claude Code.
5. Preserve behavioral parity without requiring identical implementation.
6. Allow useful platform-specific enhancements.
7. Evaluate both agents whenever a shared capability changes.
8. Verify version-sensitive agent configuration against official platform documentation.
9. Do not duplicate project rules across agent-specific files.
10. Test agentic infrastructure before considering it complete.
11. Keep the system simple enough for the entire development team to understand and use.
12. Update this document when the shared agentic architecture materially changes.
