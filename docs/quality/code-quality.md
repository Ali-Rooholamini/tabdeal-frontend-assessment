# Code Quality

> **Status:** Active
> **Scope:** Self-documenting code, comments, dead code, lint/format, legacy-vs-new consistency, and expectations for AI-generated code.
> **Related:** [Code Review](./code-review.md), [Definition of Done](./definition-of-done.md), [Project Structure](../architecture/project-structure.md)

## Self-Documenting Code and Comments

Code should be **self-explanatory**.

Avoid comments that explain what straightforward code already says. Comments are not a substitute for clear naming, proper structure, or readable implementation.

❌ Avoid:

```js
// Get user data
const userData = getUserData();

// Check if user is logged in
if (isAuthenticated) {
    ...
}
```

🚩 If the code needs comments throughout to explain basic operations, fix its readability and structure first.

✅ Prefer improving:

* variable and function names;
* component boundaries;
* function responsibilities;
* control flow;
* data structures;
* overall code organization.

### When Comments Are Appropriate

Comments are acceptable for information that **cannot reasonably be expressed by the code itself**:

* ✅ a non-obvious technical limitation;
* ✅ a complex business rule (e.g. Shaparak / settlement rules);
* ✅ a necessary workaround;
* ✅ an external dependency or backend constraint;
* ✅ a deliberately unusual implementation.

Even then, keep comments to the minimum necessary.

## Dead Code and Leftovers

Do not commit:

* commented-out code. Git history keeps it, so delete it (existing examples such as the `validateRoute` block in `router/index.js` are legacy);
* `console.log` / `debugger`;
* unused imports, components, props, emits, constants, or icons;
* new `TODO`s without context. If a TODO is unavoidable, say what is missing and why (`// TODO: ApiService does not support responseType blob yet`).

## Consistency With the Project Direction

* New UI uses the **new component structure** (`global/` `Base*`, `common/`, `template/`). Do not add new `P*` components. See [Project Structure](../architecture/project-structure.md#component-structure).
* API calls follow the [two mandatory rules](../development/api-and-data-fetching.md#the-two-mandatory-rules): endpoints only in `services/`, consumed only as `.then().catch().finally()`.
* Reuse existing composables, utils, and constants before writing new helpers (e.g. `useLoading`, `errorMessage`, `debounce`, `persianToEnglish`).
* Legacy code is not precedent. Do not copy a legacy pattern just because the neighbouring code uses it. Also do not refactor unrelated legacy code as part of a feature. Keep changes scoped to the task, and record the problem in the [tech-debt list](../tech-debt.md) instead.

## Lint and Format

* Before opening a Merge Request, lint and format **the files you changed**: `yarn eslint --fix <files>` and `yarn prettier --write <files>`. The whole-repo `yarn lint` / `yarn format` also touch unrelated files, and the repo still has pre-existing lint errors.
* Do not fight the formatter or disable lint rules inline without a stated reason.

## AI-Generated Code

Developers remain fully responsible for code produced with AI assistance.

Before submitting AI-assisted work for review:

1. Read and understand the generated code.
2. Verify that it actually does what the task requires, by running the flow and not only reading the code.
3. Remove unnecessary AI-generated comments.
4. Refactor unclear code instead of explaining it with comments.
5. Check it against these docs. AI agents tend to drift toward generic framework patterns (e.g. `async/await` + `try/catch`, new ad-hoc components, Nuxt/TypeScript idioms), and those are not this project's conventions.

AI is a **development assistant**, not a replacement for understanding the implementation. The team must be able to understand and maintain the code independently.
