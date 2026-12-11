# Tech Debt

Track verified issues outside the current change. Include the evidence, user or developer impact, and an intended follow-up.

## Adding an Entry

Search for an existing entry before assigning a new `TD-NNN` ID. Describe what was observed and which change should address it. Remove the entry when the underlying issue is resolved.

## TD-002 Inherited runtime scaffold

`app/app.vue` renders `NuxtWelcome`. `nuxt.config.ts` sets Persian RTL defaults, and `app/plugins/api.js` still uses a shop bearer-token flow. The installed scaffold lacks a Nuxt type checker such as `vue-tsc`. These gaps affect route readiness, design defaults, API ownership, and type verification. Address them in the scaffold and API steps of the implementation plan.
