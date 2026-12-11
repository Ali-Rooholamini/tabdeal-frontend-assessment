# TypeScript

Use TypeScript for new services, route code, and Vue components. Use `<script setup lang="ts">` for new Vue components and keep annotations close to the boundaries they describe. Let TypeScript infer straightforward local expressions.

## Type Ownership

- Put app-wide types in `app/types/`. Group query and response contracts under `app/types/api/`, including `CharacterListQuery`, `PaginatedResponse<T>`, `Character`, `Episode`, and `Location`.
- Use `shared/types/` when a contract is actually consumed by both Nitro and the Vue app. Keep component-local prop, event, and state types beside the component.
- Model the API's actual response shape and nullable fields. Use a generic for recurring structures such as pagination. Prefer named interfaces and small unions over elaborate utility types.
- Use type-only imports when importing a type explicitly. Validate runtime inputs such as route IDs and query values before passing them to a service. Normalize documented shape differences, such as a single episode object versus an array.

## Verification

Nuxt's generated TypeScript projects are referenced by `tsconfig.json`. Check with `yarn nuxt typecheck` once a compatible checker is installed. The scaffold's checker is pending. The production build and ESLint checks complement the typecheck.

[Nuxt TypeScript](https://nuxt.com/docs/4.x/guide/concepts/typescript) · [Nuxt typecheck](https://nuxt.com/docs/4.x/api/commands/typecheck)
