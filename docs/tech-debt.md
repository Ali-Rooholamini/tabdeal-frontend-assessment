# Tech Debt

Track verified issues outside the current change. Include the evidence, user or developer impact, and an intended follow-up.

## Adding an Entry

Search for an existing entry before assigning a new `TD-NNN` ID. Describe what was observed and which change should address it. Remove the entry when the underlying issue is resolved.

## TD-002 Missing Nuxt type checker

The installed scaffold lacks a Nuxt type checker such as `vue-tsc`. Add it in the type-checking step so Vue and TypeScript contracts can be verified independently of the production build.
