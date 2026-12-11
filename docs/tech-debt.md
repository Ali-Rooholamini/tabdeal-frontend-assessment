# Tech Debt

Track verified issues outside the current change. Include the evidence, user or developer impact, and an intended follow-up.

## Adding an Entry

Search for an existing entry before assigning a new `TD-NNN` ID. Describe what was observed and which change should address it. Remove the entry when the underlying issue is resolved.

## TD-001 Inherited workflow and development guidance

The remaining root, workflow, agent, and developer guides still refer to PayStar's GitLab/Jira process, plain JavaScript, SPA conventions, or merchant-specific components. Examples include `AGENTS.md`, `docs/ai/mcp-setup.md`, `docs/workflow/merge-requests.md`, and the inherited review and implementation skills. Some links, such as `docs/development/vue-and-vite.md`, point to files absent from this repository. Align the workflow and agent instructions with the assessment and remove or consolidate stale developer guidance in the following documentation work.

## TD-002 Inherited runtime scaffold

`app/app.vue` renders `NuxtWelcome`. `nuxt.config.ts` sets Persian RTL defaults, and `app/plugins/api.js` still uses a shop bearer-token flow. The installed scaffold lacks a Nuxt type checker such as `vue-tsc`. These gaps affect route readiness, design defaults, API ownership, and type verification. Address them in the scaffold and API steps of the implementation plan.
