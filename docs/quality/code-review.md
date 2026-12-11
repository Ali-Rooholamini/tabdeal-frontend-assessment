# Development and Code Review Quality Gate

> **Status:** Active
> **Scope:** Developer self-validation, reviewer responsibilities, review ownership, regressions, and quality gates.
> **Related:** [Merge Requests](../workflow/merge-requests.md), [Definition of Done](./definition-of-done.md)
### Development and Code Review Quality Gate

A Merge Request must not be considered ready for review until the developer has verified that the implemented flow works correctly and matches the approved design.

Code review is **not a substitute for basic developer-level testing and validation**.

### Developer Responsibilities

Before requesting a review, the developer must verify the complete affected flow.

This includes:

* Following the entire user flow from beginning to end.
* Verifying that all relevant buttons and interactions work.
* Checking that the implementation matches the approved design.
* Checking loading, success, error, and empty states where applicable.
* Verifying navigation and redirects.
* Testing relevant edge cases.
* Confirming that no obvious UI or functional issues remain.
* Re-checking the flow after making requested changes during review.

The Merge Request should be considered ready only when the developer has completed this validation.

### What Should Not Reach Code Review

Reviewers should not be expected to identify basic issues such as:

* A button that does not work.
* A button that clearly differs from the approved design.
* A broken basic user flow.
* Missing obvious UI elements.
* Incorrect navigation.
* A feature that cannot be completed from beginning to end.
* Obvious design mismatches that should have been caught during development.

The purpose of code review is to evaluate the **quality, correctness, architecture, maintainability, and potential issues** of an implementation—not to perform basic functional testing that should already have been completed by the developer.

### Reviewer Responsibilities

Reviewers are responsible for performing a complete review of the affected flow, not just reviewing the changed lines of code.

This applies to:

1. The initial review.
2. Every subsequent review after requested changes.

After changes are made, the reviewer should verify that:

* The requested changes were implemented correctly.
* The original functionality still works.
* The complete affected flow remains functional.
* The changes did not introduce regressions.
* The implementation still matches the approved design.

Pre-existing problems found in the affected flow are not findings against the change. Record them in the [tech-debt list](../tech-debt.md) (the AI reviewer reports them as *tech-debt candidates*, and the developer adds them).

### Project-Specific Review Checklist

In addition to the full-flow check, reviewers verify the project conventions:

* **API:** endpoints only in `services/<domain>`, built on `ApiService` / `authApiService`. Callers use `.then().catch().finally()`, with no `async/await` + `try/catch` around service calls. Loading uses `useLoading()` and is reset in `.finally()`; errors go through `errorMessage()`. See [API and Data Fetching](../development/api-and-data-fetching.md).
* **Components:** new UI uses `global/` `Base*`, `common/`, `template/`. No new `P*` components; existing components are extended rather than duplicated; forms use `BaseForm` + `BaseForm*` without mixing legacy inputs. See [Components](../development/components.md).
* **Placement:** page-only code stays with its page; shared code in `composables/`, `services/`, `constants/<domain>/`, `utils/`. See [Project Structure](../architecture/project-structure.md).
* **Routing:** `definePage` name/layout set, permissions registered in `routePermissions`, access rules changed only in `router/middlewares.js`.
* **Stores:** actions in `UPPER_SNAKE_CASE`, state changed only through actions, user-bound state reset on logout.
* **Requests:** same-page races handled, empty vs error states separated, every new or changed cache backed by [the cache decision](../development/api-and-data-fetching.md#the-cache-decision) (cache report in the MR description, explicit TTL, reset path for user-specific data).
* **UI:** RTL correct (logical utilities, `dir="ltr"` on IBAN/numbers), mobile and desktop both checked, Persian digits converted before API calls.
* **Icons:** existing icon reused if available; new icons use `currentColor`, no gradients.
* **Cleanliness:** no `console.log`, commented-out code, unused code, or unexplained TODOs.
* **Scope:** no unrelated refactors mixed into the MR.
* **Size and commits:** MR and each commit within the [size limits](../workflow/merge-requests.md#merge-request-size); review **commit by commit**: each commit has one responsibility and mechanical changes are in separate commits. Part MRs of a `Major` task target the correct branch.

### Review Ownership

Reviewers are trusted to provide a meaningful quality gate before a Merge Request is merged.

The review process should therefore be performed with sufficient time, attention, and understanding of the affected flow.

A Merge Request should not be approved merely because the requested code changes appear to have been made. The reviewer must have reasonable confidence that the complete implementation is correct and functional.

### Quality Gate

The following sequence should be followed:

```text
Development
     ↓
Developer Self-Review
     ↓
Complete Flow Validation
     ↓
Design Validation
     ↓
Merge Request
     ↓
Code Review
     ↓
Requested Changes (if needed)
     ↓
Re-validation of Complete Flow
     ↓
Approval
     ↓
Merge
```

The goal of this process is to prevent obvious functional and design issues from reaching the review stage and to ensure that every approved Merge Request meets the project's expected quality standards.
