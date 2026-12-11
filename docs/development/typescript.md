# TypeScript

Use TypeScript for new services, route code, and Vue components. Use `<script setup lang="ts">` for new Vue components and keep annotations close to the boundaries they describe. Let TypeScript infer straightforward local expressions.

## Type Ownership

- Put app-wide types in `app/types/`. Group query and response contracts under `app/types/api/`, including `CharacterListQuery`, `PaginatedResponse<T>`, `Character`, `Episode`, and `Location`.
- Use `shared/types/` when a contract is actually consumed by both Nitro and the Vue app. Keep component-local prop, event, and state types beside the component.
- Model the API's actual response shape and nullable fields. Use a generic for recurring structures such as pagination. Prefer named interfaces and small unions over elaborate utility types.
- Use type-only imports when importing a type explicitly. Validate runtime inputs such as route IDs and query values before passing them to a service. Normalize documented shape differences, such as a single episode object versus an array.

## Function Contracts

These conventions apply to both JavaScript and TypeScript.

- Name variables for the data they hold and functions for the action they perform. When a file handles several kinds of state, include the subject, such as `searchInput` and `characterListRequestKey`. Use boolean names that read like conditions, such as `isCharacterListLoading`.
- Use a destructured options object for functions that take **three or more arguments**. A function with one or two arguments can use positional parameters when their meaning is clear. Use named options earlier when two arguments have interchangeable types or unclear roles.
- Add a default only when omission is valid and the default describes the intended behavior. For example, an omitted page can mean page 1. Keep a required character ID required. Preserve the difference between an omitted filter, an empty string, and a value supplied intentionally when the contract distinguishes them.
- Name options after their role in the app. Translate names to upstream query keys in the service. When materially changing a legacy signature, update its callers in the same step. Keep existing signatures intact during unrelated work.

```ts
interface CharacterListOptions {
  search?: string
  page?: number
  signal?: AbortSignal
}

function listCharacters({ search, page = 1, signal }: CharacterListOptions) {
  return requestCharacterPage({ query: { name: search, page }, signal })
}

listCharacters({ search: 'rick', page: 2, signal })
```

In this example, `requestCharacterPage` stands for the service's transport call. The call site shows what each value means, and the optional abort signal can be passed independently of search or page.

Use JSDoc in existing JavaScript modules when it clarifies a shared contract. Prefer type declarations for that contract in TypeScript. For linting, use the repository's [script and conventions](../architecture/project-structure.md#package-manager-and-scripts).

## Verification

Run `yarn typecheck` to check the app with Nuxt and `vue-tsc`. Nuxt generates the TypeScript projects referenced by `tsconfig.json`. Use the typecheck as a separate validation step alongside ESLint and the production build.

[Nuxt TypeScript](https://nuxt.com/docs/4.x/guide/concepts/typescript) · [Nuxt typecheck](https://nuxt.com/docs/4.x/api/commands/typecheck)
