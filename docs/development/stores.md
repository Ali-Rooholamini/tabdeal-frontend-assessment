# Stores

> **Status:** Active
> **Scope:** Shared application state, Pinia store style, action/getter naming, reset behavior, and API coordination.
> **Related:** [API and Data Fetching](./api-and-data-fetching.md), [JavaScript](./javascript.md)

## Existing Stores

| Store | File | Owns |
| --- | --- | --- |
| `useAuthStore` | `stores/auth.js` | token, user profile, login state, permissions (`can`, `canAll`) |
| `useServicesStore` | `stores/services.js` | the user's gateways list (loaded by the router guard) and the gateway card chart data (`/gateways`, reused for 2 minutes) |
| `useDrawerStore` | `stores/drawer.js` | which drawer is open, its data/metadata (`OPEN_DRAWER_ACTIONS`, `CLOSE_DRAWER`) |

Use these before adding a new store. Add a new store only for state that is genuinely shared across pages, layouts, or otherwise unrelated component branches.

## Store Style

Stores use the Pinia **options syntax**, in one file per store in `src/stores/`, and are imported explicitly:

```js
import { defineStore } from "pinia";

export const useDrawerStore = defineStore("drawer", {
    state: () => ({
        isDrawerOpen: false,
        drawer: "",
    }),

    actions: {
        SET_DRAWER_NAME(name) {
            this.drawer = name;
        },
        CLOSE_DRAWER() {
            this.isDrawerOpen = false;
        },
    },
});
```

Follow the same style in new stores. Do not mix in setup-syntax stores.

## Naming

All store **actions** use **UPPER_SNAKE_CASE**, so state-changing operations stand out at the call site:

```js
❌ goToHome()
✅ REDIRECT_TO_HOME()
✅ SET_USER_PROFILE_DATA(data)
✅ RESET_GATEWAYS_DATA()
```

**State** and **getters** use camelCase (`userProfile`, `gatewayCount`, `permissions`, `canAll`). The legacy getter `getIsLoggedin` predates this rule. Do not copy the `get` prefix.

## Contracts

Local form, modal, and temporary UI state stays local unless sharing it gives a clear benefit.

* State must have an explicit initial value in `state()`.
* State tied to the current user must have a reset action and must be cleared on logout / user switch. `REMOVE_LOGIN_STATE` / `CLEAR_LOGIN_STATE` already reset the gateways store. Hook new user-bound stores into the same path.
* Components change store state **through actions**, not by assigning store properties directly. Read reactive state with `storeToRefs(store)`.
* A store is not an API layer. Endpoint functions stay in `services/`. An action may call a service when the result is shared state, using the [Promise-chain convention](./api-and-data-fetching.md#the-two-mandatory-rules), and must never leave its loading flag stuck after a failure or cancellation (reset it in `.finally()`).
