# API and Data Fetching

> **Status:** Active
> **Scope:** API infrastructure (`plugins/axios.js`, `services/ApiService.js`), service modules, the mandatory Promise-chain request convention, loading/error handling, caching, cancellation, and request lifecycle.
> **Related:** [Page Architecture](../architecture/page-architecture.md), [Project Structure](../architecture/project-structure.md), [Stores](./stores.md), [Composables](./composables.md), [JavaScript](./javascript.md)

This application is a client-side Vue 3 SPA. Every backend call goes through one fixed path:

```text
Page (or Store action)
        ↓  calls
Service function            src/services/<domain>/*.js
        ↓  returns the Promise of
ApiService / authApiService src/services/ApiService.js
        ↓
Axios instance              src/plugins/axios.js (coreInstance / authInstance)
        ↓
Backend
```

---

# The Two Mandatory Rules

These two rules are **not optional and not stylistic**. Every new or changed API call must follow both.

## Rule 1 — Endpoints live only in `services/`

* Every endpoint is a **named, exported function** inside a service module under `src/services/`.
* Pages, components, stores, composables, and the router **never** contain endpoint URLs, never import `axios`, and never import `coreInstance` / `authInstance` / `shopInstance`.
* A service function **only builds the request and returns the Promise**. It does not handle the result: no `.then` for UI, no toast, no loading, no store writes, no navigation.

```js
// src/services/core/user.js
import { ApiService } from "@/services/ApiService";

export function deleteUserShebaNumbers(id) {
    return ApiService.delete(`sheba-number/${id}`);
}
```

## Rule 2 — Consume services only as a Promise chain

The caller uses the returned Promise with `.then()` / `.catch()` / `.finally()`.

**`async/await` with `try/catch/finally` is not allowed for API calls.**

✅ Correct:

```js
import { getUserAddress } from "@/services/core/user";
import { useLoading } from "@/composables/useLoading";
import errorMessage from "@/utils/errorMessage";

const { isLoading, enableLoading, disableLoading } = useLoading();
const addresses = ref([]);

function fetchAddresses() {
    if (isLoading.value) return;

    enableLoading();

    getUserAddress()
        .then(({ data: { data } }) => {
            addresses.value = data;
        })
        .catch((error) => {
            errorMessage(error);
        })
        .finally(() => {
            disableLoading();
        });
}
```

❌ Not allowed:

```js
async function fetchAddresses() {
    try {
        enableLoading();
        const { data } = await getUserAddress();
        addresses.value = data.data;
    } catch (error) {
        errorMessage(error);
    } finally {
        disableLoading();
    }
}
```

❌ Also not allowed (bypasses services):

```js
import { coreInstance } from "@/plugins/axios";
coreInstance.get("address").then(...);
```

Why: one consistent shape across the codebase — success in `.then`, failure in `.catch`, cleanup in `.finally` — makes every request flow readable and reviewable at a glance, and keeps loading cleanup impossible to forget.

This also applies to:

* **Sequential requests** — chain them by returning the next Promise from `.then()`:

  ```js
  createAddress(payload)
      .then(() => getUserAddress())
      .then(({ data: { data } }) => {
          addresses.value = data;
      })
      .catch(errorMessage)
      .finally(disableLoading);
  ```

* **Parallel requests** — use `Promise.all` / `Promise.allSettled` and chain on it:

  ```js
  Promise.all([getProvincesList(), getUserAddress()])
      .then(([provincesRes, addressRes]) => { ... })
      .catch(errorMessage)
      .finally(disableLoading);
  ```

* **Router guards and store actions** that call services — same convention.

`try/catch` remains fine for **non-API** synchronous code that can throw (`localStorage`, `new URL()`, `JSON.parse`).

Existing `async/await` + `try/catch` around service calls (`pages/gateways/[id]/setting/index/change-sheba.vue`, `transaction-switching.vue`, `loadGateways` in `router/index.js`) is legacy. Do not copy it; convert it when the flow is materially changed.

---

# API Infrastructure

## Axios Instances — `src/plugins/axios.js`

| Instance | Base URL | Used by |
| --- | --- | --- |
| `coreInstance` | `VITE_BASE_PATH` | `ApiService` |
| `authInstance` | `VITE_AUTH_BASE_PATH` + `X-Consumer: VITE_X_CONSUMER` | `authApiService` |
| `shopInstance` | `VITE_SHOP_BASE_PATH` | not wrapped — do not use without first adding a wrapper |

Shared interceptors on all instances:

* **request** — attaches `Authorization: Bearer <token>` from `useAuthStore()`;
* **response** — if the body contains `access_token` + `expires_at`, stores them via `SET_USER_TOKEN`.

There is **no global 401/redirect interceptor**. Unauthenticated users are handled by the router guard; API error display is done by `errorMessage()` in `.catch`.

Do not create new axios instances or interceptors outside `plugins/axios.js`. That is an infrastructure change and must be deliberate.

## API Wrappers — `src/services/ApiService.js`

Service functions call these wrappers, never axios directly.

```js
ApiService.get(url, query = {}, headers = {}, cacheTTL)   // query → URL params; abortable; optional cache
ApiService.post(url, data = {}, headers = {})             // data → body
ApiService.delete(url, data = {}, headers = {})           // data → body

authApiService.get(url, query = {}, headers = {}, cacheTTL)
authApiService.post(url, data = {}, headers = {})
authApiService.put(url, data = {}, headers = {})
authApiService.delete(url, data = {}, headers = {})       // data → body
```

* Use `ApiService` for the core panel API and `authApiService` for the auth service (login, OTP, register, password, passkeys).
* `ApiService` has no `put`. If a core endpoint needs PUT/PATCH, add the method to `ApiService` deliberately rather than calling `coreInstance` from a service.
* Request-specific headers go in the `headers` argument, e.g. uploads:

  ```js
  export function updateGateway(gatewayId, formData) {
      return ApiService.post(`gateway/${gatewayId}`, formData, {
          "Content-Type": "multipart/form-data",
      });
  }
  ```

* Do not attach `Authorization` manually in services — the interceptor does it.
* Known exception: `services/core/settlements.js#getExcelExport` calls `coreInstance` directly because the wrapper does not support `responseType: "blob"` yet (marked `TODO`). The fix is to extend `ApiService`, not to copy this pattern.

---

# Service Modules

## Location and Grouping

```text
src/services/
├── ApiService.js
├── core/      affiliate, allotment, gateway, notifications, settlements,
│              stakeholders, ticket, transactions, user, wallet
├── auth/      auth.js
└── admin/     admin.js
```

* Group by **backend domain**, one file per domain. Add the function to the existing domain file; create a new file only for a new domain.
* Do not group by HTTP method (`get.js`, `post.js`) or by page.
* Services are **plain JS modules, not composables** — no `ref`, no lifecycle hooks, no `use*` naming.
* Import with the alias: `import { getGateways } from "@/services/core/gateway";`

## Naming

Name after the business operation: `getGateways`, `getCurrentGateway`, `updateGateway`, `createAddress`, `deleteUserShebaNumbers`. Avoid generic names (`request`, `fetchData`, `callApi`).

## Arguments

Follow the [JavaScript](./javascript.md) rule: **three or more inputs → one destructured object**. Build the payload in an explicit `data` / `query` variable when it improves readability.

```js
export function createAddress({ address, postal_code, city_id }) {
    const data = {
        address,
        postal_code,
        city_id,
    };

    return ApiService.post("address", data);
}
```

Many existing services use 3+ positional arguments (e.g. `getShebaChangeRequestList(shop_id, page, perPage)`). They are legacy, not precedent.

Pass query values through the `query` argument, not by concatenating them into the URL:

```js
// ✅
return ApiService.get(`shaparak/user-change-requests/${shop_id}`, { page, perpage });
// ❌ legacy
return ApiService.get(`sheba-number/list?hashid=${shop_id}&shop_type=${shop_type}`);
```

## What a Service May Contain

* endpoint path, HTTP method, path params, query/body construction;
* request-specific headers and cache TTL;
* request de-duplication when it is part of the endpoint contract (see `getGateways`, which shares one in-flight Promise and still re-throws errors).

It must **not** own: component/page state, loading, toasts, navigation, store writes, or page-specific response reshaping.

---

# Responses and Contracts

* A service returns the raw axios response Promise. The caller destructures what it needs:

  ```js
  getCurrentUser().then(({ data: { data: user } }) => { ... });
  // paginated lists: the page object holds data, current_page, total, ...
  getUsers(params).then(({ data: { data: usersPage } }) => {
      rows.value = usersPage.data;
  });
  ```

* **Do not guess backend contracts.** Confirm the request/response shape from the task, backend docs, real payloads, or an existing verified consumer. Do not write speculative fallbacks such as `payload.items ?? payload.results ?? payload.data`. If the contract is unknown, report it as missing information.

---

# Request Lifecycle in Pages

Pages own page-level fetching and orchestration (see [Page Architecture](../architecture/page-architecture.md)):

```text
Component ── emit ──> Page ──> Service ──> Backend
                       │
                       └── state ── props ──> Component
```

Components should not call services for page-level business flows; they emit and let the page request. Self-contained units that are opened by name (drawers in `molecules/drawers`, standalone modals) may own their own request, and still follow both mandatory rules.

## Loading — `useLoading()`

Use `useLoading()` from `@/composables/useLoading`; do not create ad-hoc `const loading = ref(false)` for request state.

```js
const { isLoading, enableLoading, disableLoading } = useLoading();
```

* Guard against duplicate execution: `if (isLoading.value) return;`
* Always reset in `.finally()`.
* Independent flows get their own instance with descriptive aliases — do not share one loading flag between the initial fetch and an action:

  ```js
  const {
      isLoading: isSubmitLoading,
      enableLoading: enableSubmitLoading,
      disableLoading: disableSubmitLoading,
  } = useLoading();
  // or keep the object: const provinceLoading = useLoading();
  ```

## Success

Handle in `.then()`: update state, show `toast.success(data.message)` (from `vue3-toastify`), close UI, refetch, navigate, reset forms.

## Errors — `errorMessage()`

Use the shared handler `@/utils/errorMessage` in `.catch()`. It shows a Persian toast for network errors, 401/403/404/429/5xx, field errors (`data`/`errors` objects), or `message`, and returns the displayed text.

```js
.catch((error) => {
    if (error.response?.status === 404) {
        isNotFound.value = true;
    } else {
        errorMessage(error);
    }
})
```

* Handle business-specific statuses first, then fall back to `errorMessage`.
* Do not write another generic error-toast helper.
* Do not swallow errors silently, except intentional ones such as aborted requests.

## Empty vs Error

A successful empty response is not an error. Keep loading / data / empty / error as separate UI states (`BaseStateMessage` exists for empty/error messaging).

---

# Cancellation

* Every `ApiService.get` / `authApiService.get` registers an `AbortController` in the shared `useController()` registry (keyed `url_JSON(query)`).
* The router `beforeEach` in `router/index.js` aborts every registered request on navigation and clears the registry (`user/current_{}` is the only request kept alive).
* POST/DELETE are **not** registered and are not aborted on navigation.
* Route cancellation does **not** protect against races on the same page (filters, search, pagination, period changes). For those, guard with a request version/identity so an older response cannot overwrite a newer one — see `fetchUsers` in `pages/users/index.vue` for a version-guard example.
* When a refresh with a new context fails, do not leave the old context's data on screen as if it belonged to the new one: clear it, or show it explicitly as stale.

---

# Caching

This is a merchant's financial panel. A stale copy (an old balance, amount, or status) can mislead a financial decision, and a copy that outlives its session can show one user's data to another. So every cache is a **decision about specific data**, researched first and approved by the developer. No data type is automatically allowed or forbidden.

## The Cache Decision

Before adding or changing any cache (an `ApiService` TTL, a response kept in a store, or any other reuse of an earlier response):

1. **Research the data.** Answer from the code and the endpoint, not from assumptions:
   * What is the data? Is it user-independent (reference data) or user-specific?
   * Can it change while the user is in the panel (incoming payments, settlements, the user's own edits, admin actions), and how often?
   * What does a stale copy cost the user? Could an old amount, status, or balance mislead them?
   * Can it outlive its owner: logout, a new login session, impersonation, an owner or account switch?
   * What must clear it: which owner changes and which mutations?
   * What does the cache gain (requests saved, load time), measured or estimated?
2. **Report and recommend.** Write a short cache report: the answers above, the proposed mechanism and TTL, and a recommendation (cache or do not cache) with the reasons.
3. **The developer decides.** An agent never adds a cache on its own. It presents the report and its recommendation, and the human developer makes the final decision. The cache is added only after the developer explicitly approves it. When the recommendation is not to cache, the agent presents the report the same way, and the developer still decides.
4. **Report it in the MR.** An MR that adds or changes a cache includes the cache report in its description ([Merge Requests → Additional Information](../workflow/merge-requests.md#additional-information)), so reviewers see what was decided and why.

## `ApiService` GET Cache (User-Independent Data)

GET caching is **opt-in** per service, by passing the `p-cache-route` header and a TTL:

```js
export function getProvincesList() {
    return ApiService.get("/province/list", {}, { "p-cache-route": true }, 60000);
}
```

* The cache (`useCache()`) stores the in-flight Promise, so identical concurrent GETs share one request.
* **Always pass an explicit `cacheTTL`.** The default-TTL fallback in `useCache.setItem` does not work correctly.
* The cache is in-memory and is **not cleared on logout or user switch**, and failed (non-aborted) cached Promises stay until TTL expiry. Because it has no reset path, use it only for **static, user-independent reference data** (provinces, banners, ticket categories). User-specific data needs a store-backed cache (below).
* The cache policy belongs to the service; callers do not need to know whether a call is cached.

## Store-Backed Cache (User-Specific Data)

When the cache decision approves caching user-specific data, keep it in the Pinia store that owns that data, so it has a reset path:

* The response and its fetch time are state, set by one action.
* The store's reset action clears both, and every path that changes the data's owner calls it (logout, a new login session, an owner change). Mutations that change the data clear it too.
* The TTL is explicit: a named constant next to the fetch, with a comment on what it reuses and what clears it. Choose it from the risk in the cache report.

Example: gateway card charts on `/gateways`: `gatewayCharts` / `SET_GATEWAY_CHARTS` in `stores/services.js`, cleared by `RESET_GATEWAYS_DATA`, with a 2-minute TTL in `pages/gateways/index.vue`.

---

# Stores and Composables

* A store action may call a service when the result is genuinely shared state (e.g. `auth`, `services` gateway list). Endpoint URLs still stay in services. See [Stores](./stores.md).
* Composables must not fire requests on import; a request runs only when the consumer calls a composable method. See [Composables](./composables.md).
* Both follow the Promise-chain rule.

---

# Checklist for a New or Changed API Flow

* [ ] Endpoint function added to the correct `services/<domain>` file, using `ApiService` / `authApiService`.
* [ ] Service only builds the request and returns the Promise.
* [ ] Caller uses `.then().catch().finally()` — no `async/await` + `try/catch`.
* [ ] `useLoading()` with guard; reset in `.finally()`; separate state per independent flow.
* [ ] Errors go through `errorMessage()` (after any business-specific handling).
* [ ] Response contract verified, not guessed.
* [ ] Empty state, same-page races, and failed refreshes considered.
* [ ] Any new or changed cache went through [the cache decision](#the-cache-decision): report written, developer approved, explicit TTL, a reset path for user-specific data, and the report in the MR description.
* [ ] If real backend access was not available, say so explicitly; do not claim runtime validation.

---

# Legacy Code

Existing code that uses `try/catch` around API calls, positional 3+ arguments, query strings concatenated into URLs, manual loading refs, or direct axios instances is **legacy, not precedent**. Follow this document for new and materially changed flows; do not do broad unrelated refactors to convert surrounding legacy code.


# API and Data Fetching

> **Status:** Active
> **Scope:** Service ownership, request lifecycle, AsyncData, event-driven requests, client data reuse/invalidation, and public cache isolation.
> **Related:** [Page Architecture](../architecture/page-architecture.md), [Nuxt Standards](./nuxt.md), [Composables](./composables.md), [Stores](./stores.md), [SEO](./seo.md)

These are standards for new and materially changed Buyer flows. Existing code is evidence of current behavior, not a requirement to reproduce legacy mistakes. The [rendering matrix](./nuxt.md#rendering-matrix) owns route declarations and their current matching limitations.

## Choose by lifecycle

HTTP method alone does not determine request ownership.

| Request purpose | Standard |
| --- | --- |
| Initial page data or setup/render-owned reactive data | `useAsyncData` + a service function |
| User-triggered search, explicit filters, load more, or an independent manual request | Handler/method + a service function |
| Refresh an existing AsyncData source | Its `refresh()` method, or targeted `refreshNuxtData` from another owner |
| Mutation such as profile update, favorite toggle, or form submit | Handler + a service function, followed by intentional state reconciliation |

A GET may be event-driven. An SSR search route may render a shell while fetching results only after interaction. Conversely, URL-driven search that owns initial rendered content needs setup-owned data. Do not move required public content to client events merely to avoid SSR work.

The page normally coordinates page requests. Components receive props and emit actions; shared state may justify store coordination, and reusable reactive behavior may justify a composable. Shared auth initialization is infrastructure. See [Page Architecture](../architecture/page-architecture.md) for boundaries and exceptions.

## Service modules and transport

`app/services/` contains plain JavaScript/TypeScript modules, not composables. Each exported function names a backend operation, owns its endpoint/method/query/body, calls `$shopApi`, and returns the request Promise.

Representative existing service:

```js
export function getUserFavorites(query = { type: "product" }) {
    const { $shopApi } = useNuxtApp();
    return $shopApi("favorites", { query });
}
```

Service functions may obtain the injected client through `useNuxtApp()` when invoked in an active Nuxt application context. Resolve context synchronously before asynchronous work; do not resolve it at module import time, assume it survives arbitrary `await` boundaries, or call these modules as independent Nitro server services. If a new flow needs explicit client injection or request options, establish that contract deliberately.

Services return `$fetch`'s parsed response body, not an Axios response wrapper. A nested `data` property in current consumers comes from the backend envelope. Keep UI loading, toasts, modals, navigation, and page-specific transformations outside services. Do not build normal backend endpoint URLs directly in pages/components or create a new `$fetch.create()` per operation.

### Shared API and authentication

`app/plugins/api.js` creates `$shopApi` with `$fetch.create()`. It supplies `runtimeConfig.public.shopBasePath`, JSON headers, cookie-based bearer authentication when a token exists, and shared 401 handling through `REMOVE_USER_LOGIN_STATES()`. It does not currently implement a general retry policy, response normalization, or automatic AsyncData invalidation.

`useSecureCookie` chooses the development or secure production cookie name. `app/plugins/auth.js` calls the auth store's current-user request when logged in. These are universal plugins: review both SSR and browser execution before changing them.

Normal services must not duplicate authorization headers or global unauthorized handling. The existence of an authenticated client does not make its results suitable for shared rendering. See [Public SWR isolation](#public-swr-isolation).

## Setup and render-owned data

Use `useAsyncData` to own Nuxt-aware request state, server rendering, payload transfer, hydration, and keyed reuse. The service still owns transport.

Representative list shape, with pagination returned as data rather than written as a handler side effect:

```js
import { getShopProducts } from "~/services/shops";

const route = useRoute();
const page = ref(1);
const shopId = computed(() => route.params.shop_id);
const dataKey = computed(() => `shop-${shopId.value}-catalog`);

const { data, status, error, refresh } = useAsyncData(
    dataKey,
    () => getShopProducts(shopId.value, { page: page.value })
        .then(({ data: { data: products, meta } }) => ({ products, meta })),
    { watch: [page] },
);

const totalPages = computed(() => data.value?.meta.last_page ?? 0);
```

This illustrates lifecycle and the envelope used by existing list consumers; verify shop identifiers and backend contracts for the flow being changed. The key represents one current catalog per shop. Reset pagination when changing filters/shop context, before requesting the new dataset.

### With and without await

`useAsyncData` does **not** require `await` for SSR participation. Without it, setup continues and returned refs may initially contain defaults/`undefined`; render loading, failure, and empty states deliberately. Nuxt waits for eligible server requests before rendering.

Use `await useAsyncData(...)` when following setup code actually depends on completion. Do not add/remove `await` as a style change. It does not override `server: false`, `immediate: false`, or lazy execution. With `server: false`, initial data waits until hydration completes even when the call is awaited in client setup. Use `lazy` intentionally when choosing non-blocking client navigation, and validate the resulting loading UX.

### Handler purity and hydration

Handlers obtain and return data. Do not mutate unrelated refs/stores, pagination state, or UI inside them, and do not put mutations, navigation, or toasts in them. Payload reuse can skip the handler on hydration, leaving side-effect state inconsistent with server HTML.

Return a defined, serializable data shape. Use meaningful empty results such as an empty array instead of relying on `undefined`/`null` as a successful payload; do not fabricate a resource to conceal a failure. Derive render state from hydrated data with computed values. When an existing stateful composable requires synchronization, do so outside the handler with explicit initial/timing behavior and validate SSR and hydration.

Nuxt 4 defaults AsyncData to shallow data refs. Replacing `data.value` makes updates observable; mutating nested objects/arrays in place may not. Choose `deep: true` only when the source needs deep reactivity, consistently across same-key callers.

### Keys, shared state, and reactive inputs

An explicit key is dataset identity. Include shop/resource/user context when datasets must remain independent. A computed key can track changing route parameters; a string captured once in setup does not become reactive by itself.

Not every filter must be in the key: one key may intentionally represent the current filtered result for a shop, with reactive dependencies driving refetches. Include filter/page values when independent result variants must coexist. Two independently configured lists must not share one key merely because both fetch products.

Same-key calls share `data`, `error`, `status`, and `pending` refs. Keep `handler`, `deep`, `transform`, `pick`, `getCachedData`, and `default` compatible across callers. Options such as `server`, `lazy`, `immediate`, `dedupe`, and `watch` can differ, but their combined behavior must still represent one coherent source. Reuse an existing value through `useNuxtData` when another fetch owner is unnecessary.

Track dependencies through a reactive key, `watch`, or an intentional explicit refresh. Keep handler inputs and watched/debounced inputs aligned; watching a value without updating the actual request parameters is insufficient. Avoid redundant refetch mechanisms for the same change.

User-specific keys and state need a login/logout/account-switch invalidation policy. A fixed user-data key is not a cross-user isolation strategy.

### Loading, errors, and cancellation

Use AsyncData's lifecycle refs for its requests. `status` distinguishes `idle`, `pending`, `success`, and `error`; `pending` alone does not distinguish an idle/deferred request from a completed one. Treat success with no items separately from request failure. Provide retry where appropriate.

Keep older requests from committing results for newer user intent. AsyncData deduplication does not fix an incorrect key or stale parameters. Transport cancellation requires propagation of an abort signal through a service to `$fetch`; current Buyer services do not expose a general signal option. Do not claim network cancellation simply because an AsyncData execution was superseded.

## Event-driven requests

Search after interaction, infinite scroll, explicit filtering, and mutations may call services directly. Use local `useLoading()` state, keep independent requests separate, and release loading in `finally`, including failure/cancellation paths.

A wrapper must return the actual request Promise when a caller awaits or composes its lifecycle. Declaring a wrapper `async` without returning or awaiting its request resolves too early. Do not swallow failures if a composing caller must observe them.

For example, a page-owned profile submission can compose the service lifecycle:

```js
import { updateUserProfile } from "~/services/customers";

const { isLoading, enableLoading, disableLoading } = useLoading();

function submitProfile(payload) {
    if (isLoading.value)
        return;

    enableLoading();
    return updateUserProfile(payload).finally(disableLoading);
}
```

The submitting UI must handle the resulting rejection and success state. The busy guard returns no Promise, so callers must account for that outcome instead of blindly chaining `.finally()` on every invocation.

### Search, filters, and pagination

- Debounce typing where appropriate. A debounce reduces request frequency but does not prevent an older response overwriting newer intent.
- Capture the query/filter/page associated with a request. Ignore stale responses or cancel superseded requests through a supported transport contract.
- Reset accumulated results, pagination, and load-more state before a new search/filter dataset is requested. Empty search and failed search must have deliberate UI behavior.
- For paginated replacement, replace the current page's result. For load more, append only to the dataset that initiated the request.
- Check `current_page < last_page`, or the verified backend equivalent. The presence or absence of `last_page` alone is not a load-more condition.
- Prevent overlapping initial/load-more requests and duplicate appends. Advance a page only when it can be committed, or roll it back on failure so retries cannot skip data.
- Return the load-more Promise through every wrapper so observers and loading indicators track completion.

The initial list may still belong to AsyncData, with subsequent scrolling owned by events. Do not create an AsyncData source per appended page by default. Public pagination also needs URL/crawl behavior defined by [SEO pagination](./seo.md#pagination).

## Data reuse and invalidation

These mechanisms have different owners:

| Mechanism | What it does |
| --- | --- |
| Nitro route SWR | Caches rendered route output on the server/deployment platform and revalidates according to its policy. |
| AsyncData payload and keyed state | Transfers eligible server results through hydration and shares the current source within the Nuxt app. |
| `getCachedData` | Decides whether an execution can reuse a value instead of running its handler. |
| `useNuxtData(key)` | Accesses the existing keyed value; creates no backend request or separate cache. |

Payload hydration is not a promise of permanent caching across navigation. Static payload reuse depends on payload extraction/output; Nuxt can clean up keyed state when consumers are gone. Do not depend on a previously visited page always retaining its data.

### getCachedData

The normal lookup uses payload data while hydrating and static data otherwise. A custom lookup changes this behavior; returning `undefined` requests a cache miss. Prefer `??` over `||` when valid falsy cached values must be preserved.

Custom reuse is an explicit freshness decision, not a default for every request. It needs a bounded/understood reuse policy and must not suppress new search/filter results or mutation refreshes. Nuxt's granular cache behavior can consult `getCachedData` for manual refresh, refresh hooks, and watchers as well as initial execution.

An illustrative initial-only reuse policy is:

```js
function getInitialCachedData(key, nuxtApp, { cause }) {
    if (cause !== "initial")
        return undefined;

    return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key];
}
```

Use such a policy only when initial reuse is intended, all same-key callers agree, and clearing/invalidation also accounts for the source of cached data. This example adds no TTL or background refresh. Existing about/contact pages use an unconditional payload/static lookup; those implementations are not the standard for reactive data.

**`getCachedData` alone is not client-side SWR.** Returning a cached value skips fetching; stale-while-revalidate requires both reuse and intentional background revalidation.

### useNuxtData

`useNuxtData(key)` gives a ref to known keyed data. If the source was never fetched or has been cleared, it may be `undefined`; provide an explicit fetch path or missing-data state. Buyer’s address edit flow currently attempts to reuse `customer-addresses` before fetching addresses; inspect its lifecycle limitations before copying it.

It can support optimistic updates, but reconcile success and roll back failure. Prefer replacing shallow values over nested mutation.

### Refresh and clear

| API | Intended use |
| --- | --- |
| Instance `refresh()` / `execute()` | Rerun that source; returns a Promise. Custom cached-data policies can still supply a value. |
| `refreshNuxtData(key)` or an array of keys | Refresh matching registered AsyncData instances. Await/return its Promise when completion matters. |
| Instance `clear()` | Reset data to its default, clear error/pending state, return status to idle, and cancel the pending execution. Does not itself fetch. |
| `clearNuxtData(key)` / key array / predicate | Invalidate matching Nuxt data state without immediately fetching. Omitted keys clear all data, so prefer the owned subset. |

`refreshNuxtData` is not a service registry for fetching arbitrary missing/unmounted datasets. Consumers must own a fetch when no active source exists; deactivated KeepAlive consumers may still refresh until unmounted. Do not globally refresh unrelated sources after a local mutation.

After a successful mutation, intentionally update the owning value, refresh affected sources, or clear stale state for the next owner. Select according to what remains mounted and whether immediate freshness is required. Reconcile private state when authentication changes; store reset alone does not clear unrelated AsyncData. A custom external/static cache can repopulate cleared state, so review that policy too.

## Public SWR isolation

Public SWR output must be user-independent: HTML, AsyncData payloads, serialized Pinia state, metadata, and structured data are all part of the response. Do not include current-user profiles, personalized favorites, carts, private prices, orders, or other user-specific state in shared output. A client-only component does not prevent universal infrastructure from serializing private state.

`$shopApi` attaches a token when available in its execution context. Inspect the full route/plugin/store/service flow and the backend response contract before concluding public data is anonymous. Authenticated SSR is valid for an uncached private response; it is not permission to share that response publicly.

Nitro v2 cached handlers drop incoming headers unless configured through `varies`; the inspected default handler therefore does not automatically forward cookies into a cached render. This is a framework mechanism, not proof that every deployment, proxy, middleware, or future cache configuration is safe. The current storefront matcher defect also prevents inferring an active cache leak merely from the auth plugin. Record conditional concerns as validation gaps until demonstrated.

When a public page needs personalized state, load it through an isolated user-specific flow that cannot populate shared output. Validate cold and warm cache requests in anonymous → user A → user B order and the reverse, inspecting payloads as well as visible UI. Deployment cache changes require production-like validation.

### Nitro SWR versus client state

Refreshing/clearing AsyncData does not purge Nitro route output. Nitro revalidation does not automatically update data already held by a mounted client. Identify the cache that owns stale data after a mutation; immediate public consistency requires an explicit server invalidation design.

Route-level SWR remains the intended server caching approach for public rendered pages. Its configuration belongs in `routeRules`; it does not require creating one server API per page. A separate cached server handler/function is an optional architecture for sharing expensive backend results across routes, not a prerequisite for route caching. Do not add a proxy/cache layer without a demonstrated need.

## Backend contracts and validation

Establish endpoint paths, identifier formats, authentication requirements, query/body fields, response envelopes, pagination metadata, and personalization from reliable backend/task information or verified usage. Do not hide uncertainty behind guesses such as `items ?? results ?? data ?? list`. Existing usage shows what this frontend expects, not proof the backend fulfills it.

For changed flows, validate request lifecycle, keys, reactive navigation, loading/error/empty states, Promise composition, pagination boundaries, stale responses, mutation invalidation, and applicable SSR/hydration/cache behavior. Inspect server output on public routes and compare initial hydration with client navigation. Development-mode success is not SWR validation.

Large legacy request refactors remain dedicated tasks. See [Alignment Follow-ups](../architecture/alignment-follow-ups.md) for current examples and unresolved backend/runtime questions.

## Official references

- [Nuxt AsyncData](https://nuxt.com/docs/4.x/api/composables/use-async-data): handler lifecycle, shared options, shallow data, and cache lookup.
- [useNuxtData](https://nuxt.com/docs/4.x/api/composables/use-nuxt-data), [refreshNuxtData](https://nuxt.com/docs/4.x/api/utils/refresh-nuxt-data), and [clearNuxtData](https://nuxt.com/docs/4.x/api/utils/clear-nuxt-data).
- [Nitro v2 caching](https://v2.nitro.build/guide/cache): rendered-response cache, headers, variation, and invalidation.

These were consulted through official Nuxt knowledge during alignment. Match APIs to the installed version; newer online documentation is not permission to use an unsupported option.
