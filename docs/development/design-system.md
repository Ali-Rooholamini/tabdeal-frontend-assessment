# Design System

Use the [assessment frames](./figma.md) as the visual reference. The target UI is dark, English, and left-to-right. The app shell uses English and LTR. The inherited light palette will be replaced in the design-token phase.

## Foundations

- Define a small set of CSS color tokens in the global styles and expose their semantic names in Tailwind. Cover page background, card and input surfaces, primary and muted text, accents, status, and focus. Components use the semantic tokens. Keep literal color values in the token definitions.
- Read exact color, type, spacing, radius, and gradient values from the design before implementing the palette. Check text and focus contrast, particularly against dark surfaces.
- Follow the mobile and desktop layouts in Figma. Choose breakpoints for the content layout and check intermediate widths. Use a single column on narrow views and expand the grid when there is room. API pagination determines the number of characters per page.

### Token reference

During the design-token and shared-UI phase, record the verified color values, CSS token names, Tailwind utilities, and intended uses here as part of the same change that defines them in code. Add the typography, spacing, radius, gradient, and responsive decisions that the two pages use. Update this reference alongside future token changes.

## Component Reuse

| Candidate | What to check |
| --- | --- |
| `PageContainer` | Shared page width and spacing. |
| `PageBackButton` | Accessible detail-to-list link with the correct icon direction and preserved list state. |
| `BoxContent` | Whether its slots and styling suit episode or location cards. |
| `BaseButton` | Search submit and other actual controls in the route flows. |
| `BaseFormTextInput` | A simple labeled search field. Review inherited form validation, digit processing, copy, and password variants before keeping them. |

Map uses from both screens and their loading, empty, and error states before removing a primitive. Check Nuxt auto-imported references and package dependencies during cleanup. Keep character-specific UI in the feature as described in [Project Structure](../architecture/project-structure.md#component-structure).

Use native links, buttons, form labels, and landmarks. Provide visible focus, meaningful heading order, and textual status alongside color. See the [Definition of Done](../quality/definition-of-done.md#verification).
