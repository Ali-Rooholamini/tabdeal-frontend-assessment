# Components

> **Status:** Active
> **Scope:** Where components go, which component generation to use, component contracts, optional props/defaults, and `defineModel` naming.
> **Related:** [Project Structure](../architecture/project-structure.md#component-structure), [Page Architecture](../architecture/page-architecture.md), [Vue and Vite](./vue-and-vite.md), [JavaScript](./javascript.md)

## Placement and Generation

Read [Project Structure → Component Structure](../architecture/project-structure.md#component-structure) first, and check the [Design System](./design-system.md) catalog for an existing component. In short:

* New UI is built from the **new structure**: `global/` (`Base*` primitives), `common/` (app-wide composites), `template/` (`The*` shell parts). Feature-only components go in `components/pages/<feature>/`.
* **Reuse before creating.** If a `global/` or `common/` component is close to what you need, extend it with a prop or slot instead of hand-rolling markup or adding a near-duplicate.
* Do not create new `P*` components. `PButton`, `PIcon`, the table system, and the drawer system are still the standard because no `Base` replacement exists yet.
* Forms: `BaseForm` + `BaseForm*` inputs. Never mix them with legacy `P*` inputs in one form.

## Component API Basics

* `<script setup>` in plain JS. Declare props with the **object syntax** (`type`, `required`, `default`, `validator`), not the array syntax.
* Declare every emitted event in `defineEmits([...])` with camelCase names (`"submit"`, `"close"`, `"removeInitialImage"`).
* Use named slots for customizable regions (e.g. `prepend` / `append` in `BaseFormTextInput`), and `defineSlots()` when the component checks which slots are present.
* `defineExpose` only what a parent legitimately needs (e.g. `validate`, `isValid` on form fields).
* Components render state and emit intent. Page-level API calls belong to the page. See [API and Data Fetching](./api-and-data-fetching.md#request-lifecycle-in-pages).

## Optional Props and Default Values

This rule follows the project's Vue and JavaScript standards.

Optional component props (`required: false`) should use `undefined` as their default value unless there is a specific reason to provide another meaningful default.

This establishes a clear semantic distinction between:

* A value that was intentionally provided
* A value that was not provided at all

For example:

```js
const props = defineProps({
    icon: { type: String, default: undefined },
    title: { type: String, default: undefined },
    message: { type: String, required: true },
    description: { type: String, default: undefined },
    link: { type: String, default: undefined },
    linkLabel: { type: String, default: "Full Guide" },
    type: {
        type: String,
        default: "warning",
        validator: val => ["warning", "error", "info"].includes(val),
    },
    columnStyle: {
        type: Boolean,
        default: false,
    },
});
```

`default: undefined` should be preferred over values such as `null` or an empty string (`""`) when the prop is conceptually optional and no meaningful default exists.

This is more consistent with JavaScript semantics: if the parent does not provide an optional value, the value should remain **undefined**, rather than representing the absence of data with an arbitrary placeholder.

### When Another Default Is Appropriate

A different default value is acceptable when:

* The component has a meaningful default behavior.
* The default value improves readability.
* The component's logic explicitly relies on that default.
* The default represents the natural initial state of the prop.

For example:

```js
linkLabel: {
    type: String,
    default: "Full Guide",
}
```

or:

```js
type: {
    type: String,
    default: "warning",
}
```

The rule is therefore **not to use `undefined` blindly**, but to avoid unnecessary placeholder defaults when no meaningful default behavior exists.

## Component Models

### `defineModel` Naming Convention

The name of a model must clearly communicate **what data the model represents** whenever the component contains multiple models or when the model's purpose is not immediately obvious.

Avoid generic model names that do not communicate their purpose.

For example, if a model contains user-related data:

```js
const userDataModelValue = defineModel("userData");
```

The exact naming should reflect the project's established naming convention, but the model's purpose must be immediately understandable.

This becomes especially important when a component contains multiple `defineModel` declarations.

For example:

```js
const userData = defineModel("userData");
const filterData = defineModel("filterData");
const paginationData = defineModel("paginationData");
```

A developer should be able to understand what each model contains without inspecting how it is used throughout the component.

### When `modelValue` Is Acceptable

`modelValue` is acceptable when **all of the following are true**:

* The component has only one model.
* The model's purpose is obvious from the component itself.
* The data being passed is simple and does not require additional context to understand.

For example, a simple input-like component can reasonably use:

```js
const modelValue = defineModel();
```

### Prohibited

❌ Using a completely generic name such as:

```js
const model = defineModel();
```

is not allowed.

`model` provides no meaningful information about the data being exchanged and should never be used as a model name.

The goal is to make the data contract between a component and its parent immediately understandable from the component API itself.
