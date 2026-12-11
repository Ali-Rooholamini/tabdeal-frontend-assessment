# API and Data Fetching

The assessment uses the public Rick and Morty REST API at `https://rickandmortyapi.com/api`. It requires no API key. Confirm input fields, response shapes, and error semantics against the API before implementing them.

## The Two Mandatory Rules

1. **Services own endpoints.** Define endpoint functions in `app/services/`. Services use `$fetch`, accept typed inputs and an abort signal where relevant, and return typed data. Keep route state, notifications, and rendering decisions in their consumers.
2. **Pages own render-time data.** Call a service from `useAsyncData` when its result contributes to page rendering. Await the composable at the page boundary when setup needs the result. For a request initiated only by an explicit client event, call the service from that handler and manage the event's state there.

### Required Promise Style

Use Promise chains for API calls. Return the request Promise, transform successful responses in `.then()`, handle or translate expected failures in `.catch()`, and clean up caller-owned state in `.finally()` when cleanup is needed. Use this style inside services, page handlers, and async data callbacks. Keep the Nuxt `await useAsyncData(...)` call at the page boundary for SSR. Do not wrap service calls in `async/await` and `try/catch`.

## Request Lifecycle in Pages

- Use SSR-enabled async data for the initial list and detail views. Key the request by its validated dataset, such as the list query and page or the character ID. Derive displayed state from the async data result. Return a defined, serializable value and keep the handler free of UI side effects.
- The detail route renders character information on the server, including the current location name from the character record. Episodes and additional location details start concurrently on the client after character data is available. Keep the location name visible while its metadata loads or if that request fails. Give each section its own request status, skeleton, and retry action.
- Pass the handler's signal through to the underlying fetches. Keep a response for an older search or page from updating the current view. Test that flow with quick navigation and slow responses.
- Treat loading, empty, not found, and upstream failure as distinct states. The list endpoint returns HTTP 404 both for a search with no matches and for an out-of-range page. Keep the status available to the page so it can handle the first page and later pages appropriately.
- Use Nuxt's SSR payload to hydrate initial data. Verify that hydration does not issue a duplicate request. Check direct page loads and client navigation.

### Choose the lifecycle by what owns the result

| Request | Owner and lifecycle |
| --- | --- |
| Initial page data or URL-driven search and pagination | The page uses `useAsyncData` with a typed service. Form events change the URL and the route inputs trigger the fetch. |
| Independent user action that does not own the rendered route data | An explicit handler returns the service Promise chain, handles failures in `.catch()`, and resets local loading in `.finally()` when applicable. |
| Retry or refresh of existing route data | The owning page calls the instance's `refresh()`. |

`await` controls when the rest of page setup continues. Nuxt can participate in SSR without a top-level await when the request is eligible. Keep SSR enabled for both assessment pages. Choose lazy client navigation deliberately and validate the resulting loading state.

### Handler purity, keys, and reactive inputs

Return the response data from the handler. Derive related values, such as the number of pages, from the result. Updating separate pagination or loading refs inside a handler can leave the hydrated page inconsistent when Nuxt reuses the SSR payload and skips that handler.

A reactive key can represent the validated character ID or the normalized search and page. Use one refetch mechanism for each input change. Same-key callers share request state and need compatible options. Nuxt 4 async data is shallow by default, so replace a result object or array when updating it.

Pass the async-data handler's `signal` into every fetch in the service flow. Debouncing reduces how often a fetch starts, and the key and cancellation policy control which result the current view uses. Test quick query and page changes so an older response cannot replace the current result.

For a cold load, distinguish `idle`, `pending`, `success`, and `error` where they affect the UI. A successful response with no characters displays an empty state. A failed request can show a retry action without being presented as an empty result.

## Endpoint Contracts

The four endpoint functions live in `app/services/rick-and-morty.ts`. The service passes through HTTP failures so each page can decide how to present or recover from them.

| Use | Endpoint | Contract |
| --- | --- | --- |
| List and search | `GET /character` | Send `name` and `page` where applicable. Read `results` and `info` together. The API controls page size. |
| Character detail | `GET /character/:id` | Read fields, episode references, and the current location reference. |
| Episode details | `GET /episode/:ids` | Use a comma-separated batch when multiple IDs are available. Normalize a single object and a batch array to one service return type. |
| Location details | `GET /location/:id` | Skip the request for an unknown location with an empty reference. |

Extract numeric IDs from related-resource references in the page that consumes them, then construct endpoint requests against the known API base through service functions. Keep reference parsing out of `app/services/`, which owns endpoint contracts. Load episodes and location in parallel after the character request. Keep service types and partial-failure handling aligned with [TypeScript](./typescript.md) and [Page Architecture](../architecture/page-architecture.md).

## The Cache Decision

Start with Nuxt payload reuse. If measurement shows that an additional cache would help, document its scope, key, lifetime, invalidation behavior, and effect on SSR. A server proxy or GraphQL client needs a specific requirement. Verify browser and deployed-server requests before introducing either.

| Mechanism | Responsibility |
| --- | --- |
| SSR payload and keyed async data | Transfer the initial result through hydration and share a keyed source within the Nuxt app. |
| `useNuxtData(key)` | Read the existing keyed value. Handle an absent value if its source has not run or has been cleared. |
| `getCachedData` | Decide whether an execution can use cached data. A custom policy also needs a freshness and refresh strategy. |
| Instance `refresh()` or `clear()` | Rerun or reset the owned request. Clearing resets state and cancels pending execution. Trigger a new fetch explicitly when needed. |
| Nitro response caching | Cache server output independently of client async data. Refreshing client data does not purge a cached server response. |

[Rick and Morty API](https://rickandmortyapi.com/documentation) · [Nuxt data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching) · [Nuxt AsyncData](https://nuxt.com/docs/4.x/api/composables/use-async-data)
