# Design System

Use the [assessment frames](./figma.md) as the visual reference. The app shell uses a dark palette, English, and LTR. Shared components use the assessment tokens.

## Foundations

- Define a small set of CSS color tokens in the global styles and expose their semantic names in Tailwind. Cover page background, card and input surfaces, primary and muted text, accents, status, and focus. Components use the semantic tokens. Keep literal color values in the token definitions.
- Use Figma Properties for authored color, typography, spacing, and radius values. Check text and focus contrast against their actual backgrounds.
- Follow the mobile and desktop layouts in Figma. Choose breakpoints for the content layout and check intermediate widths. Use a single column on narrow views and expand the grid when there is room. API pagination determines the number of characters per page.

### Token reference

The CSS source is [main.css](../../app/assets/styles/main.css). Tailwind utilities reference those custom properties and support opacity modifiers. Use the role that matches the UI and update this table when a token changes.

| Tailwind role | CSS token | Color | Intended use |
| --- | --- | --- | --- |
| `canvas` | `--color-canvas` | `#2C2E30` | Main background of both pages |
| `hero` | `--color-hero` | `#0E0E0E` | Dark base under the search and character headers |
| `surface` | `--color-surface` | `#2B3538` | Figma card fill `#0AD7F1` at 4% composited over `canvas` |
| `field` | `--color-field` | `#3B3D3F` | Search field fill |
| `media` | `--color-media` | `#404244` | Character tile fill and image fallback |
| `foreground` | `--color-foreground` | `#FFFFFF` | Headings, names, and main copy |
| `muted` | `--color-muted` | `#AAAAAA` | Dates, field hints, and unknown status text |
| `pagination` | `--color-pagination` | `#989A9C` | Inactive page numbers and navigation arrows |
| `line` | `--color-line` | `#888D8F` | Visible borders on interactive fields |
| `accent` | `--color-accent` | `#B2DF28` | Primary action, current page, and focus outline |
| `on-accent` | `--color-on-accent` | `#0E0E0E` | Text on lime action surfaces |
| `info` | `--color-info` | `#0AD7F1` | Episode codes and location metadata |
| `positive` | `--color-positive` | `#00FF80` | Alive indicator beside a text label |
| `negative` | `--color-negative` | `#FF1E00` | Dead indicator beside a text label |

Figma Properties confirmed the fills and status colors above. Figma uses `#989898` for dates. The lighter `muted` role reaches at least 4.5:1 on both `surface` and `field`. The field border and focus outline are implementation choices for visible control boundaries. Use `foreground` for status text and the status colors for indicators.

### Typography and geometry

- Use Rubik. The app self-hosts its variable Latin WOFF2 with `font-display: swap` and falls back to the system sans stack.
- Inspected desktop text uses 32 px and weight 500 for the character heading, 24 px and weight 500 for section titles, 20 px and weight 700 for episode names, and 16 px for metadata. Episode codes use weight 500 and dates use 400.
- The design reference frames are 360 px and 1920 px wide. These are reference widths. The layout adapts between them.
- The list header is 192 px on desktop and 176 px on mobile. Its logo is 116 × 36 px. The search group is 80 px high with 16 px padding and gap and an 8 px radius. Its width is 1608 px at the desktop reference and 328 px at the mobile reference. The field and button are 48 px high with 4 px radii. The headers use a gradient with `canvas` and `hero` stops.
- List cards use 16 px padding, a 16 px radius, a 1 px hover outline, and 8 px image corners. The grid gap is 24 px. Pagination uses 24 px controls with an 8 px gap and a circular active indicator. The episode card uses 16 px padding and radius.
- The detail portrait is 180 px on mobile and 240 px on desktop, with an 8 px radius. The desktop header uses a 48 px gap between the portrait and title. Episode and location cards are stacked on mobile with a 16 px gap and form a four-column grid at the desktop reference with a 24 px gap.
- The detail header includes a back link in the logo row and shows gender and subspecies beside the status when available. Related sections render the actual episode list and current location.

[Rubik font source](https://fontsource.org/fonts/rubik)

## Component Reuse

| Component | Contract |
| --- | --- |
| `PageContainer` | One page wrapper. Use its responsive gutters by default or its fluid mode for sections that span the full viewport. |
| `PageBackButton` | A text-labeled detail-to-list link with a left arrow. Pass its destination from the page, including any validated list query. |
| `BoxContent` | Episode and location article with a title and a content slot. |
| `BaseButton` | Native action button. Use `type="submit"` for search. A busy button keeps its accessible label and prevents duplicate activation. |
| `BaseFormTextInput` | Native labeled text or search input with `v-model`. Keep the accessible label when it is visually hidden. |
| `NotFound` | Text state with a title, optional caption, and a slot for a recovery action. |

Keep character-specific UI in the feature as described in [Project Structure](../architecture/project-structure.md#component-structure). Use a native search form and keep submitted route state in the page.

The list uses the supplied `public/logo.webp` wordmark. It also includes loading, empty, unavailable page, and retry states.

Use native links, buttons, form labels, and landmarks. Provide visible focus, meaningful heading order, and textual status alongside color. See the [Definition of Done](../quality/definition-of-done.md#verification).
