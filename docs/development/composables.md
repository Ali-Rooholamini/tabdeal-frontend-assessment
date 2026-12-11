# Composables

Use `app/composables/` for reusable reactive behavior or a self-contained piece of stateful logic. Keep route input, page data, and the normal fetch orchestration in the [page](../architecture/page-architecture.md). Nuxt auto-imports exports from the top level of `app/composables/`. Import explicitly when a file is outside the configured scan.

## Reuse in this project

| Existing code | Assessment fit |
| --- | --- |
| `useFormValidation` | Supports existing `BaseForm` fields via provide and inject. Keep it where a retained form needs validation. |
| `useLoading` | Can support an independent action. For route-owned requests, use the state returned by `useAsyncData`. |
| `useCurrentDevice` | Wraps VueUse `useMediaQuery` and uses a 1024 px cutoff. Let CSS drive the responsive layout. Use a media query composable when behavior actually depends on a breakpoint. |
| `useScrollToRef` and `useBackPageTitleProvide` | Inherited helpers. Keep them if the implemented navigation or UI has a real consumer. |
| `usePagination` | Expects `last_page` and `total`. The catalog uses `info.pages` and `info.count` with the current page in the route. |
| `useCache`, `useController`, and `useSecureCookie` | Inherited request and shop-session infrastructure. Check references during scaffold cleanup. Use Nuxt's request signal and payload reuse for assessment pages. |

## Contracts and Lifecycle

- Use a descriptive named `use*` export and return only the state and methods its callers need. Prefer an existing VueUse helper for debounce, media queries, or listeners where it fits.
- Keep effects scoped to their owner. Clean up timers, observers, and listeners on disposal. Defer browser-only work until it can safely run on the client.
- Avoid mutable module-level request or user state in SSR. Put transport in services and use the [data-fetching standard](./api-and-data-fetching.md) for request state, cancellation, and payload reuse.

[Nuxt composable discovery](https://nuxt.com/docs/4.x/directory-structure/app/composables)
