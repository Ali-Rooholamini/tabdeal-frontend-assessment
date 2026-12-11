# JavaScript

> **Status:** Active
> **Scope:** JavaScript readability and function contract conventions.
> **Related:** [Components](./components.md), [Stores](./stores.md), [Composables](./composables.md), [API and Data Fetching](./api-and-data-fetching.md)

The project is plain JavaScript (ES modules), with no TypeScript. `jsconfig.json` only provides the `@/*` path alias for the editor. JSDoc (`@typedef`, `@param`, `@returns`) is welcome on shared composables, utils, and complex component props when it clarifies a contract (see `useLoading.js`, `PFormTextInput.vue`). Do not add `.ts` files or `lang="ts"` blocks.

Formatting is owned by Prettier and linting by ESLint (see [Package Manager and Scripts](../architecture/project-structure.md#package-manager-and-scripts)). Do not hand-format against them.

### Function Arguments and Destructuring

When a function requires **three or more arguments**, the arguments must be passed as a destructured object.

This improves readability, makes function calls self-documenting, and reduces the risk of errors caused by argument ordering.

### Incorrect ❌

```js
export function getShebaChangeRequestList(shop_id, page, perPage) {
    return ApiService.get(`shaparak/user-change-requests/${shop_id}`, {
        page,
        perpage: perPage,
    });
}
```

The call site does not show which value belongs to which argument:

```js
getShebaChangeRequestList(gatewayId, currentPage, perPage);
```

A developer must inspect the function definition to understand the expected argument order.

### Correct ✅

```js
export function getShebaChangeRequestList({ shop_id, page, perPage }) {
    const query = {
        page,
        perpage: perPage,
    };

    return ApiService.get(`shaparak/user-change-requests/${shop_id}`, query);
}
```

The call site becomes self-documenting:

```js
getShebaChangeRequestList({
    shop_id: gatewayId,
    page: currentPage,
    perPage,
});
```

For one or two arguments, positional parameters are fine when their meaning is clear (`getCurrentGateway(gatewayId)`, `updateGateway(gatewayId, formData)`).

### Default Values

Default values may be defined when they represent a meaningful fallback or make the function's contract clearer.

```js
// services/admin/admin.js
export function getUsers({ query = {}, page = 1, perpage = 10 } = {}) {
    // ...
}
```

However, **default values must not be added unnecessarily**.

A default should exist only when:

* The function has a meaningful fallback behavior.
* The value is genuinely optional.
* The default simplifies the function's logic.
* The default makes the function contract clearer.

Do not add arbitrary defaults just to satisfy this rule.

### Why This Matters

Using an object for multiple arguments:

* Prevents argument-order mistakes.
* Makes function calls easier to understand.
* Makes adding new optional arguments safer.
* Makes APIs easier to evolve.
* Makes optional arguments explicit.

This is a **readability and maintainability rule**, not merely a formatting preference.

### Legacy

Many existing services and utils take three or more positional arguments. They are legacy, not precedent. Convert one when you materially change it and update all of its callers in the same change.
