# Components

See [Project Structure](../architecture/project-structure.md#component-structure) for placement and [Page Architecture](../architecture/page-architecture.md) for ownership. Check existing shared components before writing a new primitive.

## Component Contracts

- New components use `<script setup lang="ts">`. Declare props and emits with types that describe what the parent passes and what the component reports.
- Leave a prop optional when absence is meaningful. Add a default for deliberate behavior, such as a button variant or a false toggle. Avoid placeholder defaults that hide a missing value.
- Use named slots for customizable regions. Type the slot contract when callers receive slot props. Expose instance methods only when a caller genuinely needs imperative behavior.
- Use a named `defineModel` when a component has multiple models or the meaning of the model benefits from a name. The default `v-model` suits a simple input with one obvious value. For example, a search input can bind text while a separate `submit` event asks the page to update the route.
