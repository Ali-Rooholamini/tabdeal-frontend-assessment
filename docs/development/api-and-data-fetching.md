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
> **Scope:** API infrastructure, service ownership, endpoint contracts, caching, authentication, request lifecycle, loading/error handling, cancellation, page-level fetching, and data-flow conventions.
> **Related:** [Page Architecture](../architecture/page-architecture.md), [Project Structure and Nuxt Layers](../architecture/project-structure-and-layers.md), [Stores](./stores.md), [Composables](./composables.md), [JavaScript and TypeScript](./javascript-typescript.md)

This application is a client-side Nuxt panel. API requests are performed from the client through the project's configured API infrastructure.

All backend operations must be represented by named service functions.

Pages, components, stores, and templates must not construct endpoint URLs or create ad-hoc Axios clients directly.

The standard request path is:

```text
Page / Store Action
        ↓
Plain Service Function
        ↓
Shared API Wrapper
useShopApi / useCoreApi / useFinanceApi / useAuthApi
        ↓
Configured Axios Instance
        ↓
Backend API
```

Each layer in this flow has a distinct responsibility and those responsibilities must remain separated.

---

# API Infrastructure

The application provides configured Axios instances for different backend domains.

Current clients include:

```text
Shop API
Core API
Finance API
Auth API
```

They are accessed through the shared API wrapper composables:

```js
useShopApi()
useCoreApi()
useFinanceApi()
useAuthApi()
```

The configured Axios and API-wrapper layers own shared transport behavior such as:

* API base URLs;
* default request headers;
* API-instance selection;
* authentication headers;
* request data mapping;
* response interceptors;
* global `401` handling;
* request cancellation infrastructure;
* optional GET caching;
* environment-specific API configuration.

Do not create new Axios instances inside:

* service modules;
* pages;
* stores;
* components;
* normal feature composables.

A new Axios instance should only be introduced as an intentional infrastructure-level change.

---

# Service Modules Are Not Composables

Files inside `services/` are plain JavaScript or TypeScript modules.

They are **not Vue or Nuxt composables**.

A service function:

1. represents a named backend business operation;
2. constructs the request required for that operation;
3. calls the appropriate shared API wrapper;
4. returns the resulting Promise.

For example:

```js
export function updateProductCategory({ categoryId, title }) {
    const data = {
        title,
    };

    return useShopApi().put(`/category/update/${categoryId}`, {
        data,
    });
}
```

`updateProductCategory()` is a plain service function.

By contrast:

```js
useShopApi()
useCoreApi()
useFinanceApi()
useAuthApi()
```

belong to the API infrastructure layer and expose access to the configured API clients.

The relationship is:

```text
Service Function
      ↓
API Wrapper
      ↓
Axios Instance
```

Do not turn normal endpoint service functions into composables unnecessarily.

---

# API Wrapper Responsibilities

The shared API wrapper owns behavior common to service functions.

Its responsibilities include:

* selecting the correct configured Axios instance;
* mapping the project's `data` request convention to Axios;
* attaching current authentication information;
* providing request-controller infrastructure;
* supporting optional GET caching;
* exposing consistent `get`, `post`, `put`, and `delete` methods.

Service functions must not reproduce these responsibilities independently.

For example, a normal service should not manually:

* read the current auth token;
* construct an `Authorization` header;
* instantiate Axios;
* translate project request data into Axios `params`;
* implement its own generic cache;
* recreate shared cancellation infrastructure.

---

## Request Data Mapping

The project intentionally uses a consistent `data` property in service functions.

The API wrapper translates it according to the HTTP method.

```text
GET
data → query parameters

DELETE
data → query parameters

POST
data → request body

PUT
data → request body
```

For example:

```js
return useShopApi().get(`/category/${slug}`, {
    data: query,
});
```

is translated by the wrapper into a GET request with query parameters.

Similarly:

```js
return useShopApi().post("/category/create", {
    data,
});
```

uses `data` as the POST request body.

Do not replace this project convention inside service functions with raw Axios-specific patterns such as:

```js
{
    params: ...
}
```

unless the shared API abstraction itself is intentionally being changed.

The project API wrapper is the source of truth for transport mapping.

---

# Service Ownership

Endpoint functions must live in the service module that owns the corresponding business domain.

Service placement follows the project's general ownership architecture.

---

## Root Services

Use root-level services for functionality that is:

* application-wide;
* genuinely shared;
* product-independent;
* not owned by one specific product layer.

For example:

```text
app/services/
├── ticket.js
├── authentication.js
├── profile.js
└── ...
```

A support-ticket API used across the panel belongs to root ownership rather than a product layer.

---

## Product-Layer Services

Endpoints owned by one product must remain inside that product layer.

For example:

```text
app/layers/starshop/services/
├── category.js
├── product.js
├── analytics.js
└── ...
```

StarShop-specific API operations belong to StarShop.

They must not be moved into root services merely because they are backend calls.

Likewise, another product layer must not consume StarShop's private service implementation.

If an operation becomes genuinely shared across products, reassess its ownership according to [Project Structure and Nuxt Layers](../architecture/project-structure-and-layers.md).

---

# Service Module Organization

Group service functions by **business domain or responsibility**.

Prefer:

```text
ticket.js
category.js
product.js
analytics.js
order.js
```

Avoid organization primarily by HTTP method:

```text
get.js
post.js
requests.js
api.js
```

when those files mix unrelated business operations.

A service module may expose individual named exports:

```js
export function getSellerTickets() {}
export function createSellerTicket() {}
```

and may optionally expose a grouped object when useful:

```js
export const categoryServices = {
    getProductCategories,
    createProductCategory,
    updateProductCategory,
    deleteProductCategory,
};
```

The named functions remain the actual service contracts.

---

# Service Function Responsibilities

A service function owns the backend transport contract for one business operation.

It may define:

* endpoint path;
* HTTP method;
* path parameters;
* query/request data;
* request-body construction;
* request-specific headers;
* request-specific cache configuration;
* other request-specific transport options.

For example:

```js
export function createProductCategory({ store_id, title }) {
    const data = {
        store_id,
        title,
    };

    return useShopApi().post("/category/create", {
        data,
    });
}
```

Keeping request data in an explicit `data` variable is preferred when it improves readability, especially for create/update operations.

A normal service function should remain transport-focused.

It should not normally own:

* component state;
* page state;
* loading state;
* toast/UI feedback;
* navigation;
* modal behavior;
* generic error presentation;
* page-specific response transformation;
* UI lifecycle behavior.

Prefer:

```text
Service
→ build and return request

Page / Store
→ handle result and UI flow
```

---

# Service Function Naming

Name service functions after the business operation they perform.

Prefer:

```js
getProducts()
createProduct()
updateProductStatus()
deleteProductCategory()
getSellerTickets()
```

Avoid transport-oriented names such as:

```js
request()
fetchData()
callApi()
sendRequest()
```

unless the function itself is generic API infrastructure.

---

# Service Function Arguments

Follow the project's JavaScript/TypeScript function-argument convention.

When a service function requires **three or more inputs**, use a destructured object parameter.

Prefer:

```js
export function createCategory({
    title,
    store_id,
    parent_id = null,
}) {
    const data = {
        title,
        store_id,
        parent_id,
    };

    return useShopApi().post("/category/create", {
        data,
    });
}
```

over:

```js
createCategory(title, store_id, parent_id);
```

For one or two arguments, positional parameters are acceptable when their meaning remains clear.

For example:

```js
getFaqById(faqId);
```

or:

```js
getProductCategories(slug, query);
```

A destructured object may still be used with fewer arguments when it materially improves clarity or extensibility.

Legacy positional signatures are not automatically precedent for new contracts.

---

# Request and Response Contracts

Do not guess backend request or response contracts.

Before implementing behavior that depends on an API response, establish the actual contract from reliable evidence such as:

* backend/task requirements;
* documented API contracts;
* project types;
* actual backend payload examples;
* existing verified consumers;
* available integrations or tools.

Do not implement speculative response normalization such as:

```js
payload.items
    ?? payload.results
    ?? payload.data
    ?? payload.list
```

simply because the real contract is unknown.

If required backend information is unavailable, surface the missing contract instead of silently inventing one.

---

## Types

Define request and response types for new or materially changed service contracts where the relevant code supports typing.

TypeScript migration may remain incremental in legacy JavaScript areas.

However, new work should not increase contract ambiguity.

Do not hide an unknown API contract behind:

```ts
any
```

or broad heuristic transformation logic.

Unknown contracts should remain visible as missing information until they can be established reliably.

---

# Authentication

Authentication is an API-infrastructure responsibility.

Normal service functions must not manually retrieve or attach the current auth token.

The shared API wrapper owns attaching the current authentication context.

Conceptually:

```text
Service Function
      ↓
API Wrapper
      ↓
Current Auth State
      ↓
Authorization Header
      ↓
Axios Instance
```

Global unauthorized-response behavior is handled by the configured Axios infrastructure.

A `401` response may trigger shared authentication cleanup and navigation according to the existing authentication infrastructure.

Service functions may still provide request-specific headers when required by the backend operation.

For example:

```js
return useShopApi().post("/support/ticket/create", {
    data: formData,
    headers: {
        "Content-Type": "multipart/form-data",
    },
});
```

Do not duplicate generic authentication headers inside individual services.

---

# Caching

The project provides optional GET caching through the shared API infrastructure.

Caching is **opt-in**.

A GET request should only use the cache when the owning service explicitly determines that temporarily reusing its result is appropriate.

Example:

```js
export function getSomeReferenceData(query) {
    return useShopApi().get("/reference-data", {
        data: query,
        cache: true,
        cacheTTL: 5 * 60 * 1000,
    });
}
```

The consuming page should not need to know whether the endpoint is cached.

Cache policy belongs to the service/API contract.

---

## Cache Eligibility

Good cache candidates generally:

* change infrequently;
* have a clear acceptable freshness window;
* are safe to reuse;
* are not expected to update immediately after a mutation.

Examples may include stable reference or lookup data.

Use particular care with:

* authenticated user data;
* balances;
* carts;
* rapidly changing analytics;
* mutation-sensitive lists;
* live operational state.

Caching must be based on freshness requirements, not simply used to reduce request count.

---

## Cache Is Opt-In for Reading and Writing

When a request specifies:

```js
cache: true
```

the API infrastructure may reuse an existing valid cache entry and may store the request result.

When caching is not enabled, the request must not silently reuse a previously cached value merely because one exists.

Conceptually:

```text
cache: true
→ cache read allowed
→ cache write allowed

cache: false
→ perform backend request
```

Caching behavior should remain explicit and predictable.

---

## Cache Keys

A cache key must uniquely identify the backend request being reused.

Every request characteristic capable of changing the result must be considered.

Depending on the operation, this may include:

* API/backend domain;
* endpoint path;
* request/query data;
* authentication identity;
* other request-specific context.

Two requests that can legitimately return different data must not accidentally share the same cache entry.

Authenticated requests require particular care.

---

## Cache TTL

Cached entries must expire.

The shared cache infrastructure provides a default TTL.

A service may provide a custom `cacheTTL` when the endpoint has a meaningful freshness requirement different from the default.

Do not introduce arbitrary long TTLs solely for performance.

---

## Cache Invalidation

Mutable cached data requires an invalidation strategy.

If a mutation changes data that may exist in cache, ensure the application does not continue presenting an outdated cached response.

Potential strategies include:

* removing the affected cache entry;
* clearing an appropriate cache scope;
* explicitly performing a non-cached refresh;
* introducing a future domain-specific invalidation strategy.

Do not enable caching for mutation-sensitive data when its invalidation behavior is unknown.

---

## Authentication and Cache Isolation

Authenticated cached data must never leak between user identities.

When authentication identity changes, such as:

```text
logout
login as another user
session replacement
```

authentication-sensitive cache state must be invalidated or otherwise isolated.

Do not assume that URL and query data alone provide sufficient identity for authenticated cache entries.

---

## In-Flight Request Caching

The caching infrastructure may store an in-flight request Promise.

This can allow identical concurrent GET requests to reuse the same backend request.

Conceptually:

```text
Request A
      ┐
      ├──> Same in-flight Promise
      │
Request B
      ┘
```

A cached Promise is not equivalent to a permanently successful response.

If the underlying request fails or is canceled, the failed Promise must not remain reusable as a valid cache entry.

---

## Failed Cached Requests

Rejected or canceled cached requests must be removed so that later retries can perform a new backend request.

A transient failure must not remain cached until normal TTL expiration.

Cancellation cleanup performed during route navigation does not remove the need to correctly handle other rejected cached requests.

---

# Page-Level Data Fetching

Pages own page-level data fetching and orchestration.

The normal flow is:

```text
Page
 ↓
Service Function
 ↓
Backend
 ↓
Response
 ↓
Page State
 ↓
Component Props
```

Components should generally not initiate page-level business requests themselves.

When a component interaction requires backend work:

```text
Component
   ↓ emit
Page
   ↓
Service Function
   ↓
Backend
   ↓
Page State
   ↓ props
Component
```

Follow documented exceptions in [Page Architecture](../architecture/page-architecture.md) when moving a request to the page would create a worse architecture.

---

# Promise-Based Request Flow

For normal page and UI API flows, use the project's Promise chaining convention:

```js
service()
    .then(...)
    .catch(...)
    .finally(...);
```

Example:

```js
getProductCategories(route.params.shop_id, query)
    .then(({ data }) => {
        categories.value = data.data.data;
    })
    .catch((error) => {
        errorMessage(error);
    })
    .finally(() => {
        disableLoading();
    });
```

Do not convert ordinary request flows to:

```js
try {
    await ...
}
catch {
    ...
}
finally {
    ...
}
```

merely as a stylistic preference.

Promise chaining is the normal project convention because it keeps:

* success handling;
* error handling;
* loading cleanup;
* lifecycle transitions;

visually consistent across the codebase.

Another asynchronous control-flow style may be used when the operation genuinely benefits from it—for example, when several sequential asynchronous steps would be significantly clearer—but it should not replace the normal project request pattern without a reason.

---

# Request Lifecycle

Every user-visible request flow must deliberately consider the lifecycle states relevant to that operation.

These may include:

* idle;
* loading;
* success;
* success with empty data;
* error;
* cancellation;
* retry;
* cleanup;
* stale-request protection.

Not every request requires visible UI for every state.

However, the states must be considered rather than omitted accidentally.

---

# Loading State

Use the shared `useLoading()` composable for ordinary request loading state.

Do not introduce arbitrary request booleans such as:

```js
const loading = ref(false);
```

when `useLoading()` already represents the required lifecycle.

The standard pattern is:

```js
const {
    isLoading,
    enableLoading,
    disableLoading,
} = useLoading();
```

---

## Standard Fetch Flow

A normal primary page request follows:

```js
function fetchCategories() {
    if (isLoading.value)
        return;

    enableLoading();

    getProductCategories(route.params.shop_id)
        .then(({ data }) => {
            categories.value = data.data.data;
        })
        .catch((error) => {
            errorMessage(error);
        })
        .finally(() => {
            disableLoading();
        });
}
```

Conceptually:

```text
Loading Guard
      ↓
enableLoading()
      ↓
Service Request
      ↓
.then / .catch
      ↓
.finally
      ↓
disableLoading()
```

Loading cleanup belongs in `.finally()` so it executes after both successful and failed requests.

---

# Loading Guards

Prevent duplicate execution when an action must not run while the same action is already in progress.

Example:

```js
function handleEditSubmit(title) {
    if (isActionsLoading.value)
        return;

    enableActionsLoading();

    updateProductCategory({
        categoryId: selectedCategory.value.id,
        title,
    })
        .then(({ data }) => {
            useToast().success({
                message: data.message,
            });
        })
        .catch((error) => {
            errorMessage(error);
        })
        .finally(() => {
            disableActionsLoading();
        });
}
```

Do not use an unrelated loading state to block an independent operation.

---

# Multiple Loading States

A page may contain several independent request flows.

Examples include:

```text
Initial page request
Edit action
Delete action
Form submit
Pagination
Retry
Secondary section refresh
```

Do not force unrelated operations to share one loading state.

The primary page request may keep the default names:

```js
const {
    isLoading,
    enableLoading,
    disableLoading,
} = useLoading();
```

Independent flows should use descriptive aliases:

```js
const {
    isLoading: isActionsLoading,
    enableLoading: enableActionsLoading,
    disableLoading: disableActionsLoading,
} = useLoading();
```

Other examples:

```text
isDeleteLoading
isSubmitLoading
isPaginationLoading
isModalLoading
```

Create separate loading states according to lifecycle responsibility, not simply according to the number of API calls.

---

# Initial Page Loading vs Action Loading

The main initial fetch normally owns the primary page loading state.

For example:

```text
fetchCategories()
→ isLoading
```

Independent user-triggered mutations may own another state:

```text
Create/Edit/Delete Category
→ isActionsLoading
```

This prevents a normal action from unnecessarily returning the entire page to its initial loading UI.

---

# Success Handling

Handle normal request success in `.then()`.

Example:

```js
updateProductCategory({
    categoryId,
    title,
})
    .then(({ data }) => {
        useToast().success({
            message: data.message,
        });

        isEditModalOpen.value = false;
        fetchCategories();
    });
```

Success handling may include:

* updating page/store state;
* closing UI;
* success feedback;
* refetching affected data;
* navigation;
* resetting forms;
* emitting state changes.

Keep success behavior close to the flow that owns the request.

---

# Error Handling

Handle normal request errors in `.catch()`.

Use shared project error utilities for generic API failures.

Example:

```js
.catch((error) => {
    errorMessage(error);
})
```

Business-specific errors may be handled explicitly before falling back to the generic handler:

```js
.catch((error) => {
    if (error.status === 400)
        editCategoryTakenName.value = title;
    else
        errorMessage(error);
})
```

Do not duplicate generic API error-presentation behavior when a shared handler already exists.

Do not silently swallow errors unless the error represents an intentionally handled state such as cancellation.

---

# Request Cancellation

The project provides shared request-controller infrastructure for canceling active requests when the user leaves the current route.

API requests register an `AbortController` through the shared API infrastructure.

The global `abort-request` route middleware cancels registered requests during navigation.

Conceptually:

```text
Page Request
    ↓
API Wrapper
    ↓
Create AbortController
    ↓
Register Controller
    ↓
Request In Progress
    ↓
Route Changes
    ↓
Global Abort Middleware
    ↓
Abort Active Requests
    ↓
Clear Controller Registry
```

This prevents work belonging to the previous route from continuing unnecessarily after navigation.

---

## Persistent Requests

A request that intentionally needs to survive route navigation may be explicitly excluded from global cancellation.

Such exceptions must remain:

* deliberate;
* limited;
* documented by their behavior.

Do not add persistence exceptions merely to work around an incorrect request lifecycle.

---

## Cancellation and Cached Requests

Cached GET requests may contain their current in-flight Promise.

If such a request is aborted during navigation, the rejected cached Promise must be removed so it cannot be reused later as a valid result.

The route cancellation flow is responsible for cleaning aborted cached requests it owns.

Other request failures still require correct cache-failure cleanup.

---

## Same-Route Request Supersession

Global route cancellation does **not** mean that newer requests on the same page automatically cancel older requests.

For example:

```text
Request A
    ↓
User changes filter
    ↓
Request B
```

Both requests may still be active if the route has not changed.

Flows particularly susceptible to this include:

* search;
* filters;
* analytics period changes;
* rapidly changing selections;
* query changes;
* repeated refresh actions.

A response belonging to Request A must not overwrite state belonging to Request B merely because Request A finishes later.

Use an appropriate flow-specific strategy such as:

* request identity/version guards;
* explicit cancellation;
* another established stale-response mechanism.

Do not assume global route cancellation handles same-page races.

---

# Stale Requests

When a newer request supersedes an older request, prevent the older response from replacing current state.

This is particularly important for:

* filters;
* search;
* rapidly changing periods;
* route-dependent data;
* pagination refreshes;
* selections.

Use the simplest mechanism appropriate to the flow.

Never allow an older response to silently replace data belonging to a newer user intent.

---

# Parallel Requests

When several independent requests are required by one page, decide their failure relationship before implementation.

If all requests are required:

```text
Request A
Request B
Request C

→ one logical operation
```

a coordinated all-or-nothing strategy may be appropriate.

If partial success is allowed:

```text
Request A ✅
Request B ❌
Request C ✅
```

the page should retain valid successful data and represent the failed portion appropriately.

Before implementing parallel requests, decide:

* whether one failure should fail the entire flow;
* whether partial data is valid;
* which loading state owns the group;
* how retry behaves;
* whether failed sections should be cleared;
* how previous stale data is prevented.

---

# Failed Refreshes and Stale UI Data

When displayed data is refreshed using a new context, stale values must not accidentally remain visible as though they belonged to the new context.

Example:

```text
7-day analytics loaded
        ↓
User selects 30 days
        ↓
30-day request fails
        ↓
7-day values must not appear as 30-day values
```

Choose an explicit strategy:

* clear relevant data before requesting;
* clear the failed section when the request fails;
* preserve old data only when the UI explicitly identifies it as stale.

Do not preserve stale data accidentally.

---

# Empty State

A successful request returning no records is different from an error.

Keep these states conceptually separate:

```text
Loading
Success with data
Success with empty data
Request error
```

Represent each state according to design and product requirements.

---

# Response Handling

Normal service functions return the API Promise instead of converting responses into page-specific state.

Example:

```js
export function getFaq(query) {
    return useShopApi().get("support/faq", {
        data: query,
    });
}
```

The consumer owns extracting the data required by its flow:

```js
getFaq({
    perpage: 30,
})
    .then(({
        data: {
            data: {
                data: faqResponse,
            },
        },
    }) => {
        faqList.value = faqResponse;
    });
```

Avoid page-specific response transformation inside reusable service functions unless the transformation itself is an intentional, stable part of the service contract.

---

# Stores and API Calls

Stores may coordinate API requests when the resulting state is genuinely shared across:

* multiple pages;
* layouts;
* unrelated component branches;
* application-wide behavior.

However:

```text
Store
≠
Generic API Container
```

Endpoint definitions still belong in service modules.

A store action may call a service function when shared-state orchestration requires it.

Do not place raw endpoint URLs directly inside normal store actions.

---

# Components and API Calls

Components should not directly call service functions for normal page-level business flows.

Prefer:

```text
Component
   ↓ emit
Page
   ↓
Service Request
   ↓
Updated State
   ↓ props
Component
```

Follow the documented exceptions in Page Architecture.

Do not turn components into isolated mini-pages simply because placing an API request there appears locally convenient.

---

# Infrastructure vs Service vs UI Responsibility

Keep the layers explicit.

```text
Axios Plugin
    ↓
base URLs
default headers
global interceptors
401 behavior

API Wrapper
    ↓
API-instance selection
auth headers
request mapping
cache infrastructure
request-controller infrastructure

Service Function
    ↓
business operation
endpoint
method
payload
request-specific headers/options
cache policy
return Promise

Page / Store
    ↓
loading
success behavior
business error handling
retry
UI state
flow orchestration

Component
    ↓
render state
user interaction
emit actions
```

Do not move responsibilities across these boundaries merely for local convenience.

---

# Validation of API Changes

When adding or materially changing an API flow, verify as much of the following as is available:

* correct service ownership;
* correct API wrapper/client;
* correct endpoint;
* correct HTTP method;
* correct request payload/query;
* correct request headers;
* real response contract;
* authentication behavior where relevant;
* cache behavior where relevant;
* loading behavior;
* success behavior;
* empty state;
* error behavior;
* cancellation behavior where relevant;
* same-route race/stale-response handling where relevant;
* retry behavior;
* affected UI flow;
* relevant regression risks.

Never claim API/runtime validation was performed when authenticated backend access or real payloads were unavailable.

Record unavailable validation explicitly.

---

# Legacy Code

Existing code may not follow every rule in this document.

Examples may include:

* older function signatures;
* missing request/response types;
* inconsistent Promise handling;
* manually managed loading state;
* older service organization;
* legacy cache behavior;
* legacy request handling;
* older import conventions.

Existing legacy code is not automatically precedent for new work.

For new features and materially changed API flows, follow the current documented standard.

Do not perform broad unrelated refactors solely to make surrounding legacy code conform.

Legacy modernization should be handled intentionally through dedicated refactoring or migration work.

---

# Summary

The standard API flow is:

```text
Page / Store Action
        ↓
Plain Domain Service Function
        ↓
useShopApi / useCoreApi / useFinanceApi / useAuthApi
        ↓
Configured Axios Client
        ↓
Backend
```

Service modules:

```text
Plain JavaScript / TypeScript modules
≠
Composables
```

Ownership:

```text
Shared endpoint
→ Root Service

Product-specific endpoint
→ Product Layer Service
```

Request shape:

```text
GET / DELETE
data → query parameters

POST / PUT
data → request body
```

Standard UI request lifecycle:

```text
Loading Guard
      ↓
enableLoading()
      ↓
Service Request
      ↓
.then(success)
      ↓
.catch(error)
      ↓
.finally(cleanup)
      ↓
disableLoading()
```

Caching:

```text
Explicitly opt-in
      ↓
Service owns cache policy
      ↓
Cache identity must be safe
      ↓
TTL + invalidation considered
      ↓
Failed/canceled results must not remain reusable
```

Cancellation:

```text
Route change
      ↓
Global middleware
      ↓
Abort registered requests

Same-route replacement
      ↓
Requires separate stale-response protection
```

Core principles:

1. Keep endpoint definitions inside plain service modules.
2. Service modules are not composables.
3. Use the project's shared API wrappers instead of ad-hoc Axios clients.
4. Keep API infrastructure concerns outside service functions.
5. Keep page-level fetching and orchestration in pages.
6. Use Promise chaining for normal project request flows.
7. Use `useLoading()` for ordinary loading lifecycle.
8. Keep independent loading responsibilities independent.
9. Always clean loading state in `.finally()`.
10. Use shared generic error handling where appropriate.
11. Do not guess backend contracts.
12. Keep request/response contracts explicit.
13. Treat caching as an explicit service-level decision.
14. Never allow authenticated cached data to leak across identities.
15. Prevent failed or canceled cached requests from becoming reusable results.
16. Understand the difference between route cancellation and same-route stale-response protection.
17. Prevent stale UI data after failed refreshes.
18. Keep shared and product-specific services in the correct ownership boundary.
19. Treat existing legacy patterns as migration candidates, not automatic standards.
