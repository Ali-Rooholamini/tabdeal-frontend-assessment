# MCP Setup — GitLab, Jira, and Figma

> **Status:** Active
> **Scope:** One-time developer setup for the GitLab, Jira, and Figma MCP servers used by Claude Code and Codex in this repository: prerequisites, tokens and sign-in, environment variables, verification, and what agents may do with them.
> **Related:** [Agentic Architecture](./agentic-architecture.md), [Figma Design Context](../development/figma.md), [Merge Requests](../workflow/merge-requests.md), [AI-Assisted Implementation Workflow](../workflow/implementation-workflow.md)

The servers are already configured for the whole team in `.mcp.json` (Claude Code) and `.codex/config.toml` (Codex). **No token is committed.** Each developer provides their own GitLab and Jira tokens through environment variables. For Figma, everyone signs in with the shared team design account.

| Server | Package | Connects to |
| --- | --- | --- |
| `gitlab` | [`@zereight/mcp-gitlab`](https://github.com/zereight/gitlab-mcp) `2.3.2` (npm, via `npx`) | `https://git.paystar.ir/api/v4` |
| `mcp-atlassian` | [`mcp-atlassian`](https://github.com/sooperset/mcp-atlassian) `0.23.1` (Python, via `uvx`) | `https://jira.paystar.ir` (Jira Data Center), Jira only, no Confluence |
| `figma` | [Figma's official remote MCP server](https://developers.figma.com/docs/figma-mcp-server/) (HTTP, OAuth, nothing to install) | `https://mcp.figma.com/mcp` |

The `figma` server is account-scoped: it does not contain any file links. Agents get the file and frame from the link in the task. The team's two Figma files are listed in [Figma Design Context → Figma Files](../development/figma.md#1-figma-files), the only place to update when a file link changes.

> These differ from the backend's `new-paystar-extras` onboarding on purpose. That guide installs `@modelcontextprotocol/server-gitlab` (archived and deprecated, no MR-review tools), `@sooperset/mcp-atlassian` (does not exist on npm), and Jira **Cloud** settings (`JIRA_HOST`, `JIRA_EMAIL`, `atlassian.net`) that do not work with our self-hosted Jira. The server names `gitlab` and `mcp-atlassian` are kept the same, so tool names stay compatible with the backend's skills.

---

## 1. Prerequisites

* **Node.js 20+** (already required by the project). Provides `npx` for the GitLab server.
* **uv** (provides `uvx`) for the Jira server:

  ```sh
  # Linux / macOS (on macOS, `brew install uv` also works)
  curl -LsSf https://astral.sh/uv/install.sh | sh
  ```

  ```powershell
  # Windows (PowerShell)
  powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
  ```

  Then open a new terminal and check `uvx --version`.

* **Windows only: [Git for Windows](https://git-scm.com/downloads/win).** Claude Code runs its Bash tool in Git Bash. Without it, Claude Code falls back to PowerShell, and the `reviewer` sub-agent cannot run any shell command (its read-only guard accepts Bash only), so it cannot run `git`, `yarn eslint`, or `yarn build` during a review.
* Network access to `git.paystar.ir` and `jira.paystar.ir` (company network or VPN).
* **The team Figma account**, design.paystar@gmail.com (Professional plan, Full seat). Ask the team lead for the sign-in. Do not use your own Figma account: View, Collab, and free accounts allow only 20 read calls per month. The team account allows 200 per day and 10 per minute, **shared by the whole team**, so agents follow the [call budget](../development/figma.md#3-call-budget-agents). The Figma desktop app is not needed.

## 2. Create Your Tokens

### GitLab Personal Access Token

`git.paystar.ir` → avatar → **Preferences → Access tokens → Add new token**.

| Use | Scopes |
| --- | --- |
| Read-only (MR context for reviews) | `read_api`, `read_user` |
| Read + agent opens MRs / posts review threads on request | `api`, `read_user` |

Set an expiry date. Never share the token or paste it into a file in the repo.

### Jira Personal Access Token

`jira.paystar.ir` → avatar → **Profile → Personal Access Tokens → Create token**. Jira Data Center 8.14 or newer is required for PATs.

### Figma: no token

Figma uses OAuth. You sign in once from each agent in step 4, with the team account, and the agent stores the credentials. Do not create a Figma personal access token for this, and set no environment variable.

## 3. Set the Environment Variables

Set them in your user environment (or your secret manager), **not** in any project file. The server URLs are already in the committed config, so only the two tokens are personal.

**Linux / macOS.** Add to `~/.bashrc` (Linux) or `~/.zshrc` (macOS, whose default shell is zsh):

```sh
export GITLAB_PERSONAL_ACCESS_TOKEN="<your GitLab PAT>"
export JIRA_PERSONAL_TOKEN="<your Jira PAT>"
```

**Windows.** Set them once as user environment variables in PowerShell. Git Bash, PowerShell, and IDEs all inherit them:

```powershell
[Environment]::SetEnvironmentVariable("GITLAB_PERSONAL_ACCESS_TOKEN", "<your GitLab PAT>", "User")
[Environment]::SetEnvironmentVariable("JIRA_PERSONAL_TOKEN", "<your Jira PAT>", "User")
```

Then open a **new terminal** and start Claude Code / Codex from it. An already running terminal or IDE does not see the new values. On macOS, an IDE started from the Dock or Finder does not read `~/.zshrc`. If its agent reports missing variables, start the IDE from a terminal (for example `code .`).

## 4. Enable and Verify

**Claude Code**

1. Start Claude Code in the repository and accept the project MCP servers when asked (`.claude/settings.json` pre-approves `gitlab`, `mcp-atlassian`, and `figma` once the project is trusted).
2. Sign in to Figma: run `/mcp`, select **figma**, choose **Authenticate**, and click **Allow access** in the browser while it is signed in to the team account.
3. Check:

   ```sh
   claude mcp list
   ```

   `gitlab`, `mcp-atlassian`, and `figma` must show **✔ Connected**, with no "Missing environment variables" or "Needs authentication" warning.
4. If your personal Claude config contains **Atlassian Cloud** connectors (e.g. "claude.ai Atlassian MCP" or `plugin:design:atlassian`), disable them for this project. They cannot reach our self-hosted Jira, and a second Atlassian tool set confuses the agent.
5. The same applies to **personal Figma connectors** (the `figma` plugin, a claude.ai Figma connector, or a plugin's Figma server such as `plugin:marketing:figma`): leave them unauthenticated or disable them for this project. They expose the same tools under other names, so the project's read-only rules do not apply to them.

**Codex**

1. Trust the project (project `.codex/config.toml` is ignored for untrusted projects).
2. Sign in to Figma with the team account:

   ```sh
   codex mcp login figma
   ```

3. Check:

   ```sh
   codex mcp list
   ```

   All three servers must be `enabled`. Codex forwards the two tokens from your shell (`env_vars`) and uses the stored Figma sign-in.

**Smoke test** (either agent): ask *"List my open merge requests in paystar/paystar-front"*, *"Show Jira issue PS-123"* (use a real key), and *"Call Figma whoami"*. `whoami` does not count toward the Figma limit, so test Figma with it rather than with a design read. It must show design.paystar@gmail.com with a **Full** seat on *design.paystar's team*.

## 5. What Agents May Do

Enforced by configuration, not only by instructions:

| Action | GitLab | Jira | Figma |
| --- | --- | --- | --- |
| Read (MRs, diffs, discussions, notes, issues, search; Figma design context, metadata, screenshots, variables, design-system search, asset export) | ✅ allowed without a prompt (Claude) | ✅ allowed without a prompt (Claude) | ✅ the eight read tools in `.codex/config.toml` → `enabled_tools`: allowed without a prompt (Claude), the only tools exposed (Codex) |
| Write (create/update MR, review threads, draft notes, comments, transitions, issue updates) | ⚠️ permission prompt every time, and only when the developer asked for it | ⚠️ permission prompt every time, and only when the developer asked for it | ❌ every canvas write tool (`use_figma`, `generate_*`, `create_*`, `upload_*`, Code Connect writes, …) is denied (Claude `deny` rules) or hidden (Codex). Agents never change Figma files. |
| Delete tools | ❌ hidden (`GITLAB_PERMISSION_MODE=modify`) | ❌ `jira_delete_issue` denied (Claude `deny` rule, Codex `disabled_tools`) | — |
| Merge / approve / unapprove / rebase an MR | ❌ removed (`GITLAB_DENIED_TOOLS_REGEX`) and denied: **only the team lead merges** | — | — |
| Confluence | — | ❌ not configured | — |

The `reviewer` sub-agent has **read tools only** for GitLab and Jira, and does not use Figma: it has no Figma tools in Claude Code, and its instructions forbid Figma calls in Codex. In Claude Code, a Figma tool that is in neither list (for example, one Figma adds later) asks for permission. How agents use Figma during implementation, including the call budget: [Figma Design Context](../development/figma.md).

Every comment or note an agent posts to GitLab or Jira must say that it was agent-authored (see `AGENTS.md` → "GitLab and Jira").

## 6. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Missing environment variables: GITLAB_PERSONAL_ACCESS_TOKEN` / `JIRA_PERSONAL_TOKEN` | The variable is not set in the shell that started the agent. Export it and restart the agent from a new terminal. |
| `ENOENT … "uvx"` | Install `uv` (step 1) and restart the terminal. |
| Windows: `npx` / `uvx` not found or the server does not start | Check `where npx` and `where uvx` in a new terminal. If both resolve and the server still fails in Claude Code, add a **personal** copy of the server that starts through `cmd /c npx …` (or `cmd /c uvx …`); do not change the committed `.mcp.json`. |
| Windows: the reviewer says its shell command was blocked for the PowerShell tool | Install Git for Windows (step 1), restart Claude Code, and run the review again. |
| `401` / `403` from GitLab | Token expired, or missing scopes (`read_api` / `api`, `read_user`). |
| GitLab is older and rejects Bearer auth | Add `GITLAB_IS_OLD=true` for the `gitlab` server in your **personal** config. |
| TLS / certificate errors | Install the company CA in the OS trust store. As a last resort, use `NODE_TLS_REJECT_UNAUTHORIZED=0` (GitLab) or `JIRA_SSL_VERIFY=false` (Jira) in your **personal** config only. |
| Jira tools return nothing | The PAT user has no access to that project, or the issue key is wrong. |
| `figma` shows "Needs authentication" | Claude Code: `/mcp` → **figma** → **Authenticate**. Codex: `codex mcp login figma`. |
| Figma: rate limit or "limit reached" | Run *"Call Figma whoami"*. If it is not the team account, see the next row. Otherwise the team's shared limit is used up (10 per minute, 200 per day): wait for it to reset, and give the agent links to single frames, or screenshots, instead of whole pages ([call budget](../development/figma.md#3-call-budget-agents)). |
| Figma: `whoami` shows another account | Sign out and sign in again with the team account. Claude Code: `/mcp` → **figma** → **Clear authentication**, then **Authenticate**. Codex: `codex mcp logout figma`, then `codex mcp login figma`. In the browser, switch Figma to the team account before you click **Allow access**. |
| Figma: file not found / no access | Your Figma account cannot open the file, or the link is outdated. Check the links in [Figma Design Context → Figma Files](../development/figma.md#1-figma-files). |
| Figma tools appear twice, or a Figma write tool runs without a prompt | A personal Figma connector or plugin is also active. Disable it for this project (step 4, Claude Code item 5). |
