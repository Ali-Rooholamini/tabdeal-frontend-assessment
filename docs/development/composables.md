# Composables

Use `app/composables/` for reusable reactive behavior or a self-contained piece of stateful logic. Keep route input, page data, and the normal fetch orchestration in the [page](../architecture/page-architecture.md). Nuxt auto-imports exports from the top level of `app/composables/`. Import explicitly when a file is outside the configured scan.

## Reuse in this project

The catalog uses Nuxt async data for request lifecycle and route query parameters for search and pagination. Read the page count from `info.pages` and the result count from `info.count`. Let CSS drive the responsive layout, and use VueUse for behavior tied to a breakpoint or browser event. Introduce custom composables where the feature has reactive behavior worth extracting.

Use the shared `usePagination` composable to derive numbered entries, overflow indicators, and previous and next pages from the current and total page counts. The page owns the URL and the API result, and the pagination component renders the controls.

## Contracts and Lifecycle

- Use a descriptive named `use*` export and return only the state and methods its callers need. Prefer an existing VueUse helper for debounce, media queries, or listeners where it fits.
- Keep effects scoped to their owner. Clean up timers, observers, and listeners on disposal. Defer browser-only work until it can safely run on the client.
- Avoid mutable module-level request or user state in SSR. Put transport in services and use the [data-fetching standard](./api-and-data-fetching.md) for request state, cancellation, and payload reuse.

[Nuxt composable discovery](https://nuxt.com/docs/4.x/directory-structure/app/composables)
