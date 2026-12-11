# Code Quality

Use this checklist while implementing and checking each step. The [Definition of Done](./definition-of-done.md) covers runtime and visual validation.

- Prefer clear names and straightforward control flow. Comments should explain a non-obvious constraint, verified API behavior, or a necessary workaround.
- Keep endpoint contracts in services, page coordination in pages, and visual behavior in components. Check how the entire affected flow responds to input, errors, route changes, and requests that finish out of order.
- Use existing shared UI and helpers where their contracts fit. Keep changes scoped to the current step and record unrelated issues in [Tech Debt](../tech-debt.md).
- Check missing data, loading and retry behavior, keyboard interaction, and responsive states when they apply. For SSR changes, compare a direct load with client navigation and inspect hydration when validating.
- Remove temporary logs, commented-out code, and unused imports, props, helpers, and assets introduced by the work. Explain why any necessary TODO remains.
- Inspect the diff before committing, including unexpected file changes. Use ESLint on changed lintable files and record what was checked.
