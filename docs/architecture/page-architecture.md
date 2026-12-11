# Page Architecture and Data Flow

> **Status:** Active
> **Scope:** Page-level Separation of Concerns, page layout (`PageContainer`), page orchestration, API ownership, nested routes, drawers, props/emits flow, and prop-drilling guidance.
> **Related:** [Project Structure](./project-structure.md), [Components](../development/components.md), [API and Data Fetching](../development/api-and-data-fetching.md), [Stores](../development/stores.md)

The page (a file in `src/pages/`) is the **orchestrator**: it owns data fetching and page-level state, and it coordinates the components that render the page.

```text
                    ┌──────────────────────────┐
                    │      PAGE (src/pages)     │
                    │  services · useLoading    │
                    │  page state · orchestration│
                    └────────────┬─────────────┘
                     props  ↓    │    ↑  emits
              ┌──────────────────┼──────────────────┐
              ↓                  ↓                  ↓
       ┌─────────────┐   ┌──────────────┐   ┌──────────────┐
       │ GatewayStats│   │ ServiceChart │   │ GatewayTable │
       └─────────────┘   └──────────────┘   └──────────────┘
           components/pages/<feature>/…  (+ global/ · common/)
```

---

## 1. Separation of Concerns at the Page Layer

Vue already separates a component into `template` (markup), `script` (behavior), and `style`. At the page layer we apply the same principle one level up: **each meaningful section of a page is its own concern and, when it is worth it, its own component.**

For example, a gateway detail page may contain:

* a header with the gateway name, status, and actions;
* a statistics cards row;
* a chart;
* a transactions table;
* a short help text.

The stats row, the chart, and the table should each be a separate component, even when one of them is mostly static, because each is a distinct and sizeable section. A two-line help text does not need its own component.

Decide whether to extract based on:

1. **Size:** how much markup and logic the section has.
2. **Distinctness:** whether it is a clearly independent concern.
3. **Importance / reusability:** whether it is likely to be reused or to evolve independently.

The goal is **clear responsibility boundaries**, not the maximum number of components.

Where extracted components go:

* feature-only components: `components/pages/<feature>/…` (import explicitly);
* reusable components: `global/` (`Base*`) or `common/`. Check these before creating anything. See [Project Structure → Component Structure](./project-structure.md#component-structure).

## 2. Page Layout — `PageContainer`

Panel pages render inside the `default` layout (header, aside, drawer host, mobile navigation) and structure their own content with **`PageContainer`** (`components/common`). Use its props and named slots instead of building a custom page frame:

| Prop / slot | Content |
| --- | --- |
| `title` (+ `toBack`, `noBack`, `homeBack`) | page title, rendered with `PageBackButton`. The `title` slot replaces it for a custom title. |
| `tabs` + `tabsParamName` | route tabs, rendered with `PCategoriesWrapper`. The `tabs` slot replaces them (e.g. a divider or summary cards). |
| `#alert` | page-level `AlertMessage` |
| `#primary-action` | the page's **one** main add/create action (`PageActionButton primary`) |
| `#actions` | other page actions (settings, Excel export, …) as `PageActionButton`s |
| `#tab-actions` | page actions that sit at the end of the tabs row on desktop |
| `#before-content` | content above the main area (e.g. filters) |
| default | the main content, or `<RouterView>` for nested routes |

Where the actions show:

* **Desktop (≥ 1024px):** `#actions` and `#primary-action` on the left of the title row, `#tab-actions` at the end of the tabs row.
* **Mobile (< 1024px):** `#actions` and `#tab-actions` become one row of "app icon" buttons under the title. `#primary-action` is teleported to `#fixed-button` in the `default` layout, so it floats above the bottom navigation.

Pages never add buttons to the mobile bottom navigation. It is static.

```vue
<template>
    <PageContainer title="درگاه‌های پرداخت" to-back="/">
        <template #primary-action>
            <PageActionButton primary icon="AddCircle" title="ایجاد درگاه اینترنتی" to="/new-service" />
        </template>
        <ServiceList :services="services" :is-loading="isLoading" />
    </PageContainer>
</template>
```

Pages with a different layout (`auth`, `onboarding`, `wizzard`) set it with `definePage({ meta: { layout } })` and follow that layout's structure.

## 3. API Calls Belong to the Page

Pages make the API requests. Components display and manipulate the data they receive.

1. The page calls the service function, following the [two mandatory rules](../development/api-and-data-fetching.md#the-two-mandatory-rules): the endpoint lives in `services/`, and the call is a `.then().catch().finally()` chain with `useLoading()` and `errorMessage()`.
2. The page passes the data (and loading state) to components through props.
3. Components do UI-level work on that data.
4. If a component produces data or an action the page needs, it **emits** it.

```text
Page ──request──> Service ──> Backend
  │                               │
  │<──────────── data ─────────────┘
  │
  ├── props ──> Component (render, local UI logic)
  │                │
  └<──── emit ─────┘ (action / changed data)
```

### Actions That Need a Request

When a user action inside a component needs a request (filter, paginate, submit, delete), the component **emits the intent** and the page performs the request:

```text
TableFilter ── emit("filter", filters) ──> Page ── getTransactions(filters) ──> rows ──> TransactionsTable
```

The page stays the single owner of the request flow: loading, errors, stale responses, and refreshes.

## 4. Nested Routes — Parent and Child Pages

Many sections use a **parent route page with child routes** (`pages/gateways/[id]/index.vue` → `index/transactions.vue`, `index/settlement.vue`; `pages/gateways/[id]/setting/index.vue` → `index/fees.vue`, …).

* The **parent page** owns the data shared by every tab (e.g. the current gateway). It fetches it once, handles not-found and loading, and renders the children through `<RouterView>` in `PageContainer`'s default slot.
* The parent passes shared data **as props through `RouterView`**, and children ask for a refresh **by emitting**:

  ```vue
  <!-- parent: pages/gateways/[id]/setting/index.vue -->
  <RouterView
      :gateway-data="userGatewayData"
      :is-pending="isLoading"
      @fetch-gateway-data="getGatewayData"
  />

  <!-- or, when the child needs extra control -->
  <RouterView v-slot="{ Component }">
      <component :is="Component" :service-detail="currentService" />
  </RouterView>
  ```

* A **child page** fetches only its own section data (e.g. the transactions list for this gateway). It does not refetch the parent's entity.
* Do not use a store or provide/inject just to pass the parent's entity to its child routes.

## 5. Shared State

Use a Pinia store only when the data is shared across **unrelated** pages or layouts (current user, gateways list, open drawer). Page data stays in the page. See [Stores](../development/stores.md).

## 6. Exceptions — Components That Own Their Request

API calls inside components are **exceptions**, not the default. They are acceptable for:

* **Drawers** (`components/molecules/drawers/**`). A drawer is opened by name through the drawer store and acts as a self-contained mini-flow, so it may perform its own request (e.g. add IBAN). The page passes a **refresh callback** through `metaData` so it stays the owner of its data:

  ```js
  // page / page component
  OPEN_DRAWER_ACTIONS("addIbanDrawer", {}, { fetch: fetchSheba });

  // drawer, after a successful request
  props.metaData?.fetch?.();
  TOGGLE_DRAWER();
  ```

* **Self-contained global components** whose responsibility is the request itself, such as `LogoutModal` and `RestrictedRegion` (via `useRestrictedRegion`).
* Cases where moving the request up would clearly create more complexity than it removes. Explain why in the MR.

Every exception still follows the [API rules](../development/api-and-data-fetching.md#the-two-mandatory-rules). Existing page components that call services directly (e.g. under `components/pages/services/subCategories/ipg-gateway/`, `components/pages/tickets/`, `components/pages/new-service/ipg/actions/`) are legacy, not precedent.

## 7. Avoiding Excessive Prop Drilling

If keeping requests at the page creates long prop/emit chains or deep nesting, **do not immediately treat the page-layer rule as the problem.** There are two usual causes.

### 1. The implementation structure is wrong

Review and refactor. Consider whether:

* components are split at the wrong boundaries;
* responsibilities sit in the wrong component;
* the data flow can be simplified;
* components are nested more than needed;
* a different structure removes the drilling.

Do not use a store or provide/inject only to skip props. (`BaseForm` validation uses provide/inject on purpose; that is infrastructure, not page data.)

### 2. The design itself forces excessive nesting

If the UI design inherently requires a deeply nested structure, review it together with the design rather than adding architectural workarounds. **Do not compromise the project's architecture just to reproduce a problematic UI structure.** Raise it with the design/product owners.

## Summary

The **page** is responsible for:

* API requests and data fetching (through services, with Promise chains);
* page-level state, loading, errors, and stale-response protection;
* coordinating its components and child routes.

**Page components** are responsible for:

* rendering their UI;
* local UI behavior;
* processing data received through props;
* emitting user actions and changed data to the page.

The purpose is **clear responsibility boundaries, predictable data flow, and maintainability**, not more components.
