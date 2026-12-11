# Composables

> **Status:** Active
> **Scope:** Reusable reactive behavior, existing composables to reuse, public APIs, side effects, and request behavior.
> **Related:** [API and Data Fetching](./api-and-data-fetching.md), [JavaScript](./javascript.md)

Composables live in `src/composables/` and encapsulate **reusable reactive behavior**, not page-specific orchestration or presentational markup. They are not auto-imported, so import them with `@/composables/...`.

## Reuse Before Writing

Check the existing composables and `@vueuse/core` (already installed) before creating a new one:

| Composable | Purpose |
| --- | --- |
| `useLoading` | `isLoading` / `enableLoading` / `disableLoading` for request state. **The standard for every API flow.** |
| `useFormValidation` | `useFormValidationProvide` / `useFormValidationInject`, the provide/inject validation used by `BaseForm` and `BaseForm*` inputs |
| `useFormValidationDeprecated` | legacy validation for `P*` inputs. **Do not use in new code.** |
| `useFormError` | debounced list of invalid form fields |
| `useController` | global `AbortController` registry, used by `ApiService` and the router guard |
| `useCache` | global in-memory GET cache, used by `ApiService` |
| `useCurrentDevice` | `isMobile` / `isDesktop` (1024px breakpoint) |
| `useTable` | column/row helpers for the legacy table system |
| `useAdvancedFilter` | filter state for advanced-filter drawers |
| `useWizzardSteps` (exports `useWizard`) | multi-step wizard state |
| `useOtpCountDown` | OTP resend countdown persisted in `localStorage` per phone number (pass the phone as the second argument; storage helpers in `utils/basic.js`) |
| `useProvincesAndCities` | province/city selection from static constants |
| `useRestrictedRegion` | Iranian-IP check with retry |
| `useCaptcha` | invisible captcha for the provider set by `VITE_CAPTCHA_PROVIDER`; `getCaptchaToken()` returns a new single-use token, or `null` when captcha is off |
| `useBackToAdminPanel`, `useAuthCookies` | admin "login as user" session handling |
| `useScrollToRef`, `useCursorInsertion`, `useDynamicList` | small UI helpers |
| `usePullToRefresh` | pull-to-refresh on a scroll container (touch); used by the `default` and `onboarding` layouts with `template/ThePullToRefreshIndicator`, since the layouts turn off the browser's own pull-to-refresh |
| `useClickOutside` | legacy. Prefer `onClickOutside` from `@vueuse/core` in new code. |

If an existing composable is close, extend it with an option instead of writing a parallel one.

## Rules

* Name with the `use` prefix in camelCase. The file name matches the export (`useLoading.js` → `export const useLoading`). Use a **named export**, not `export default`.
* Return a clear, minimal public API. Do not expose internal refs or helpers that consumers do not need.
* Keep side effects explicit. A composable that starts timers, listeners, observers, watchers, or requests must clean them up when its scope is disposed (`onScopeDispose` / `onBeforeUnmount`, or vueuse helpers that clean up automatically).
* Take a destructured object when the composable accepts three or more values ([JavaScript](./javascript.md)).
* **Never make API calls on import or at setup time unless the consumer asked for it.** Requests run only when the consumer calls an explicit method (e.g. `refetchUserIp()` in `useRestrictedRegion`).
* A composable that calls a service follows the [API rules](./api-and-data-fetching.md#the-two-mandatory-rules): the endpoint lives in `services/`, the call is a `.then().catch().finally()` chain, and loading comes from `useLoading()`.
* Module-level state (a `ref` declared outside the function, as in `useCache` / `useController`) is **global singleton state**. Use it only on purpose, and prefer a Pinia store when the state is user/session-related and needs a reset path.
* Page-specific logic stays in the page. Extract it into a composable only when it is reused, or when it is large and self-contained enough that extracting it makes the page clearly easier to read.
