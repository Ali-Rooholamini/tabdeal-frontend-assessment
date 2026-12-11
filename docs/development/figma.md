# Figma Design Context

> **Status:** Active
> **Scope:** The team's Figma files, how a task references a design, how agents read Figma through the read-only `figma` MCP server within the team account's shared call budget, and how a Figma design becomes code in this project.
> **Related:** [Design System](./design-system.md), [MCP Setup](../ai/mcp-setup.md), [Project Structure → Component Structure](../architecture/project-structure.md#component-structure), [AI-Assisted Implementation Workflow](../workflow/implementation-workflow.md)

Figma shows **what** to build. This repository's docs and code decide **how** to build it. A design never overrides the project rules in `AGENTS.md` or the standards in `docs/`.

---

## 1. Figma Files

**This table is the only place the Figma links live.** When a file moves or is replaced, update only this table. The MCP configuration contains no file links.

| File | Use it for | File key | Link |
| --- | --- | --- | --- |
| **PayStar DS — Library** (design system) | component specs, variants, and variables (colors, typography, spacing) | `GEuEcUNYUrfA4ExJCw8NPl` | [open](https://www.figma.com/design/GEuEcUNYUrfA4ExJCw8NPl/PayStar-DS-%E2%80%94-Library) |
| **Paystar Core** (product design and flows) | screens, flows, Persian copy, and UI states | `oKgZDXNwWOlpJ1ea5bpgFB` | [open](https://www.figma.com/design/oKgZDXNwWOlpJ1ea5bpgFB/Paystar-Core?node-id=8081-113778&p=f&t=e4isCb1H2fpQ9Wz5-0) (opens at node `8081-113778`) |

### The Figma library is ahead of the code

The Figma library is newer than the code design system ([Design System](./design-system.md)) and differs from it in places. Syncing the two is planned work for the future Refactorer ([Agentic Architecture → Future Refactorer](../ai/agentic-architecture.md#future-refactorer)). It goes item by item and in both directions, and whichever side is correct, design or code, wins. Until then, **the code design system wins**:

* Build with the **existing** `Base*` / `common/` components and theme tokens from the [Design System](./design-system.md).
* When a design differs from them (another color value, a variant the component does not have, other spacing or radius in a shared component), do **not** change a shared component, a theme token, or `tailwind.config.js` as a side effect of the task. Use the closest existing component or token and **list the difference** for the developer: the Figma node link, what differs, and the code location. The developer decides whether it becomes part of the task.
* Extending a component with a prop or slot for the task follows [Project Structure → Component Structure](../architecture/project-structure.md#component-structure).

---

## 2. Referencing a Design in a Task

* Put a **link to the exact frame** in the task or the Jira issue: in Figma, select the frame, right-click, and choose **Copy link to selection**. The link carries the file key and the `node-id` the agent needs.
* Add one link per screen or state that matters (for example the form, its error state, and the empty list). A page link or a whole-file link is too large to read and wastes the call budget.
* **No Figma link, no Figma call.** Agents never search the files to find a design on their own.
* A screenshot pasted into the conversation costs no Figma call. It is enough for a small visual detail.

---

## 3. Call Budget (Agents)

The whole team signs in to the `figma` MCP server with one shared account, the PayStar design account **design.paystar@gmail.com** (Figma handle `Paystar`). It has a **Full seat** on the **Professional** plan *design.paystar's team*. Figma limits that account's read calls ([Figma: rate limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)):

| Limit | Read calls (Figma may change these) |
| --- | --- |
| Per day | 200 |
| Per minute | 10 |

The limit belongs to the account, so **every developer and every agent session shares it**. Use the calls a task needs for an accurate result, and no more.

**Check the account first.** `whoami` does not count toward the limit. Call it once per session, before the first Figma read. If it shows another account, or a View or Collab seat (20 calls per **month**), make no Figma read: ask the developer to sign in with the team account ([MCP Setup → Enable and Verify](../ai/mcp-setup.md#4-enable-and-verify)).

### Rules

Read only the designs linked in the task, with the tools that give the most accurate result:

1. **Large frame or section:** `get_metadata` first (a light outline with node IDs), then `get_design_context` on the nodes the step needs. Do not walk a whole page or file node by node. For a page or whole-file link, ask for frame links instead.
2. `get_screenshot` to see the design and compare your result with it.
3. `get_variable_defs` to map the design's colors, typography, and spacing to theme tokens.
4. `search_design_system` (with `get_libraries`) to find the library component behind an instance before matching it to a `Base*` component.
5. `download_assets` for images and icons the task needs. Icons then follow [SVG and Icon Standards](./svg-and-icons.md).
6. **Never read the same node twice** in a task unless the design changed. Keep the values later steps need (copy, sizes, spacing, colors, states) in your notes.
7. **Limit reached:** for the per-minute limit, wait a minute and continue. For the daily limit, stop calling Figma, tell the developer, and continue from screenshots or the description. Never retry in a loop.

---

## 4. From Design to Code

* **The MCP output is a reference, not code to paste.** `get_design_context` returns React + Tailwind by default. Rebuild the UI the project's way: Vue SFC, `Base*` / `common/` components, and theme classes. Never copy JSX, absolute positioning, or fixed pixel sizes from it.
* **Colors and typography** map to the theme tokens in [Design System → Foundations](./design-system.md#1-foundations). Never hardcode a hex or pixel value from Figma. If no token matches, use the closest one and list the difference ([section 1](#the-figma-library-is-ahead-of-the-code)).
* **RTL:** the designs are Persian and RTL. Use logical utilities and LTR values as described in [Design System → Stack and Theme](./design-system.md#11-stack-and-theme).
* **Copy:** use the Persian text from the design exactly. Do not translate or rephrase it.
* **Missing states or breakpoints:** if loading, empty, or error states, or a mobile or desktop frame, are not designed, follow the existing patterns in the code and say so in the step's manual checks.
* **Agents never write to Figma.** The team's `figma` server is read-only ([MCP Setup](../ai/mcp-setup.md#5-what-agents-may-do)). The Figma MCP server has no comment tools.
