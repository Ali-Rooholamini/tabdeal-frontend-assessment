# AI-Assisted Implementation Workflow

Use the developer's task or plan. Complete the assessment on the current branch in focused commits. The developer approves each commit.

```text
Developer task or plan
  │
  ▼
Implement the current step
  │
  ▼
Check the affected flow, validate, and inspect the diff
  │
  ▼
Present the result for explicit commit approval
  │                       │
  │ approved              └── requested changes → revise and verify again
  ▼
Commit the step's files, then begin the next step
```

## Implement the Step

- Keep one coherent responsibility per step. If an adjustment materially changes the developer's plan, agree on the change before implementing it.
- Use the standards in [docs/README.md](../README.md). Record verified issues outside the current work in [Tech Debt](../tech-debt.md#adding-an-entry).

## Validate and Check the Diff

- Apply the [Definition of Done](../quality/definition-of-done.md) to the affected flow. Run the production build and relevant checks. Report anything that could not be verified.
- Apply the [Code Quality checklist](../quality/code-quality.md) to your own diff. Check correctness, scope, and how the change fits the rest of the flow.
- Present the changed files, validation results, relevant limitations, and the proposed commit message. Keep the step open for feedback or explicit approval.

## Commit and Continue

Use a focused message such as `feat(characters): render the searchable list`. After explicit approval, stage new files by path and commit only the step's paths.

```sh
git add -- <new-paths>
git commit -m "<message>" -- <step-paths>
```

If a file also contains the developer's unrelated edits, address that before committing the file. Preserve unrelated staged work. Continue with the next planned step after the commit. The final handoff summarizes the commits, validation, and any remaining gaps. Publish only when the developer requests it.
