# Definition of Done

> **Status:** Active
> **Scope:** Minimum completion criteria before work is considered ready and complete.
> **Related:** [Code Review](./code-review.md), [Code Quality](./code-quality.md), [Merge Requests](../workflow/merge-requests.md)

A task is done only when **all** of the following hold.

### Implementation

1. ✅ Implementation complete and matches the task requirements.
2. ✅ Design matched (spacing, colors from Tailwind/DaisyUI theme tokens, typography, RTL direction).
3. ✅ Built with the new component structure (`Base*` / `common/`) where applicable; no new `P*` components.
4. ✅ API calls live in `services/` and are consumed as `.then().catch().finally()` with `useLoading()` and `errorMessage()`.

### Verification

5. ✅ Full flow tested manually from start to end, including redirects and permission-restricted routes where relevant.
6. ✅ Responsive checked: mobile (< 1024px, bottom navigation, floating primary action) and desktop (≥ 1024px, aside).
7. ✅ Loading / empty / error states checked.
8. ✅ No console errors or warnings introduced.
9. ✅ `yarn build` passes and the changed files have no ESLint errors (`yarn eslint <changed files>`). There is no automated test suite yet, so manual verification is mandatory.

### Cleanliness

10. ✅ No unnecessary comments, no `console.log`, no commented-out code.
11. ✅ No dead code (unused imports, components, icons, constants).
12. ✅ Docs updated if a convention, shared component API, env variable, or route rule changed.

### Process

13. ✅ MR description complete ([Merge Requests](../workflow/merge-requests.md)).
14. ✅ Self-review completed.
15. ✅ Code review approved.
