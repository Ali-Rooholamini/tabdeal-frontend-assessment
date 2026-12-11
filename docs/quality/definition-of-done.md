# Definition of Done

## Implementation

- The change meets the assessment requirements and follows the [page architecture](../architecture/page-architecture.md) and [data-fetching standard](../development/api-and-data-fetching.md).
- UI changes match the approved frames and use the project's semantic tokens and appropriate shared components. Intentional design deviations are documented.
- Remove unused code introduced by the change and update the guidance for any affected project contract.

## Verification

- Run `yarn build`, lint changed lintable files, and run the [Nuxt typecheck](../development/typescript.md#verification) once its checker is available. Report checks that could not run.
- For feature changes, check the complete affected flow at mobile and desktop widths. Cover search, pagination, direct links, back navigation, and applicable loading, empty, partial failure, error, and 404 states.
- Verify that both routes render character markup in their initial HTML and hydrate without unwanted duplicate requests.
- Check keyboard navigation, focus visibility, labels, accessible names, heading structure, result announcements, and contrast when UI changes.
- For image or rendering changes, verify the [performance checks](./performance.md) and actual image delivery in the relevant environment.

## Commit workflow

Self-check the full affected flow and diff. Present the result and validation before seeking approval for the step's commit. Follow the [implementation workflow](../workflow/implementation-workflow.md).
