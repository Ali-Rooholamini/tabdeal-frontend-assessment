# Project Structure

The Tabdeal assessment uses Nuxt 4, Vue 3, Tailwind CSS 3, and Yarn 1. New feature code uses TypeScript. Both assessment pages require server-side rendering. Use `package.json` and `yarn.lock` for the installed stack.

## Package Manager and Scripts

| Command | Purpose |
| --- | --- |
| `yarn dev` | Run Nuxt locally on port 3000. |
| `yarn build` | Build the Nuxt application and Nitro server. |
| `yarn preview` | Preview a production build locally. |
| `yarn lint` | Run the repository's read-only ESLint script. Use `yarn eslint <paths>` to target changed source files. |
| `yarn nuxt typecheck` | Check Vue and TypeScript once a supported checker is installed. See [TypeScript](../development/typescript.md#verification). |

## Directory Ownership

| Path | Responsibility |
| --- | --- |
| `app/app.vue` | Application entry point. The current scaffold shows `NuxtWelcome`. The route shell will render `NuxtPage`. |
| `app/pages/` | Planned file-based routes and page orchestration. |
| `app/components/` | Shared components and UI grouped by feature. |
| `app/composables/` | Reusable reactive behavior. Check for an existing Nuxt or VueUse primitive before adding one. |
| `app/services/` | Planned typed endpoint functions and response normalization. |
| `app/types/` | Planned types used across the Vue app. |
| `app/assets/`, `public/` | Assets processed by the build and public files served at fixed URLs, respectively. |
| `app/server/` | The current configured Nitro server directory. Add server handlers when an application requirement calls for them. |
| `shared/` | Add when the Vue app and Nitro both need framework-independent code or types. |

## Routing and Layouts

Use Nuxt file-based routing. The planned routes are `app/pages/index.vue` for `/` and `app/pages/characters/[id].vue` for character details. Keep initial rendering server-enabled, including when a URL contains search parameters or opens a character directly.

Place route-specific validation in the route or its page. Register middleware for behavior that genuinely applies across multiple routes. Use `NuxtLink` for navigation and a layout when multiple routes share layout behavior.

## Component Structure

- `app/components/global/` contains reusable `Base*` primitives.
- `app/components/common/` contains reusable application UI such as page containers and navigation.
- `app/components/characters/` is the proposed home for character-specific UI. Import feature components explicitly unless the Nuxt configuration opts that directory into auto-imports.
- Reserve a shared layout component for UI reused across routes. Keep route-specific rendering with the page or feature.
- Reuse an existing component when its contract fits. Components receive state through props and emit user actions. See the [design system](../development/design-system.md) for reuse candidates.

## Environment Variables

Use Nuxt runtime config for deployment-specific values. Treat values under `runtimeConfig.public` as visible to the browser. The public catalog API requires no credential. The current `.env.example` still describes inherited shop configuration and will be aligned during scaffold cleanup.

[Nuxt file-based routing](https://nuxt.com/docs/4.x/directory-structure/app/pages) · [Nuxt shared directory](https://nuxt.com/docs/4.x/directory-structure/shared)
