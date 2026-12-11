# Project Structure

> **Status:** Active
> **Scope:** Tech stack, build tooling, `src/` directory ownership, file-based routing and layouts, component structure (legacy `P*` vs new `Base*`), and where new code belongs.
> **Related:** [Page Architecture](./page-architecture.md), [Components](../development/components.md), [API and Data Fetching](../development/api-and-data-fetching.md)

The application is a **single Vue 3 SPA built with Vite** (not Nuxt). There are no Nuxt layers, no SSR, and no product sub-applications — everything lives under one `src/` root.

Code must be placed according to its **ownership** and **reuse scope**:

* feature/page-specific code stays with its page;
* code reused across features goes into the shared folders;
* new UI is built on the **new component structure** (`global/`, `common/`, `template/`), not the legacy `P*` components.

---

## Tech Stack

| Concern | Tool |
| --- | --- |
| Framework | Vue 3 (`<script setup>`, Composition API), JavaScript (no TypeScript) |
| Build / dev server | Vite 5 (`yarn dev` on port `6985`) |
| Routing | `vue-router` 4 + `unplugin-vue-router` (file-based routes from `src/pages`) |
| Layouts | `vite-plugin-vue-layouts` (`src/layouts`, default layout `default`) |
| PWA | `vite-plugin-pwa` (Workbox `generateSW`, registered in `src/plugins/pwa.js`); manifest in `public/manifest.webmanifest`, icons in `public/brand/`. See [Deployment](../operations/deployment.md#pwa-and-service-worker) |
| State | Pinia |
| HTTP | Axios (instances in `src/plugins/axios.js`, wrappers in `src/services/ApiService.js`) |
| Styling | Tailwind CSS 3 + DaisyUI 4 (custom `light` theme in `tailwind.config.js`) |
| i18n | `vue-i18n` (`src/lang/fa`, `src/lang/en`); the app is RTL Persian (`<html lang="fa" dir="rtl">`) |
| Utilities | `@vueuse/core`, `@persian-tools/persian-tools` |
| UI libraries | `vue3-toastify` (toasts), `vue3-apexcharts` (charts), `swiper`, `vue3-persian-datetime-picker`, `qrcode`, `vue-recaptcha` |
| Lint / format | ESLint (`plugin:vue/vue3-essential` + Prettier skip-formatting), Prettier |
| Component docs | VitePress in `/vitepress` (`yarn docs`) |
| Package manager | **Yarn 1** (`packageManager` in `package.json`) is the project standard. npm works too (see below). |

### Package Manager and Scripts

**Yarn 1 is the project standard**, and docs and agents write commands in the Yarn form. Developers may use npm instead. The commands are equivalent:

| Purpose | Yarn (standard) | npm equivalent |
| --- | --- | --- |
| Install dependencies | `yarn install` | `npm install` |
| Dev server (`vite --mode development`) | `yarn dev` / `yarn dev:host` | `npm run dev` / `npm run dev:host` |
| Production build (`vite build --mode production`) | `yarn build` | `npm run build` |
| Preview the build | `yarn preview` | `npm run preview` |
| ESLint whole repo **with `--fix`** (modifies files) | `yarn lint` | `npm run lint` |
| Prettier `--write` on `src/` (modifies files) | `yarn format` | `npm run format` |
| Component docs (VitePress) | `yarn docs` | `npm run docs` |
| Run a local binary (e.g. ESLint on given files) | `yarn eslint <files>` | `npx eslint <files>` |
| Add a dependency | `yarn add <pkg>` / `yarn add -D <pkg>` | `npm install <pkg>` / `npm install -D <pkg>` |

Rules:

* **No lockfile is committed.** Both `yarn.lock` and `package-lock.json` are git-ignored on purpose, so dependency versions resolve from the ranges in `package.json`. Do not commit either lockfile. Reproducible installs remain a follow-up in the [tech-debt list](../tech-debt.md) (TD-054).
* Add or upgrade dependencies with **Yarn**, so `package.json` stays the single record of declared versions.

### Environment Variables

Defined in `.env.development` / `.env.production` (currently committed to git; see [Deployment](../operations/deployment.md#environments-and-env-files)), read via `import.meta.env`:

* `VITE_BASE_PATH` — core API (`coreInstance` / `ApiService`);
* `VITE_AUTH_BASE_PATH` — auth API (`authInstance` / `authApiService`), sent with `VITE_X_CONSUMER`;
* `VITE_SHOP_BASE_PATH` — shop API (`shopInstance`);
* `VITE_CAPTCHA_PROVIDER` (`arcaptcha` / `recaptcha` / `none`) with `VITE_ARCAPTCHA_CREDENTIALS` / `VITE_RECAPTCHA_CREDENTIALS`: login-page captcha (`useCaptcha`);
* `VITE_PAYMENT_LINK_URL`, `VITE_ENVIRONMENT`, `VITE_ORIGIN_PANEL_URL`.

New variables must be prefixed with `VITE_` and added to both env files.

---

## Build Configuration (`vite.config.js`)

The config defines several things that affect how code is written:

* **Alias** — `@` → `src/` (mirrored in `jsconfig.json`). Use `@/...` for all non-sibling imports.
* **Component auto-import** (`unplugin-vue-components`) — only these directories are auto-registered:

  ```text
  src/components/atoms
  src/components/molecules
  src/components/global
  src/components/common
  ```

  Subfolders are scanned too (e.g. `molecules/drawers/**`, `molecules/table/**`). `components/pages`, `components/template`, and `components/icons` are **not** auto-imported — import them explicitly. Explicit imports of auto-imported components are also common in the codebase and are acceptable.
* **API auto-import** (`unplugin-auto-import`) — Vue APIs (`ref`, `computed`, `watch`, `onMounted`, `useTemplateRef`, `useId`, …) and router APIs (`useRoute`, `useRouter`, `definePage`, …) are global. Do not add manual imports for them. Pinia stores, composables, utils, and services are **not** auto-imported.
* **Generated files** — `auto-imports.d.ts`, `components.d.ts`, `typed-router.d.ts`, `.eslintrc-auto-import.json` are generated by the plugins. Do not edit them by hand.
* **Build output** — all `node_modules` code goes into a single `vendor` chunk.

---

## Directory Ownership

```text
src/
├── main.js            # app bootstrap: i18n, toastify, pinia, router
├── App.vue            # <RouterView /> + global toast options
├── pages/             # file-based routes (unplugin-vue-router)
├── layouts/           # route layouts: default, auth, onboarding, wizzard
├── router/            # router instance, global guards, access/redirect rules
├── components/        # see "Component Structure" below
├── composables/       # reusable reactive logic (use*.js)
├── services/          # API functions, one file per domain
│   ├── ApiService.js  # ApiService / authApiService wrappers (cache + abort)
│   ├── core/          # core API: gateway, transactions, settlements, user, wallet, ticket, ...
│   ├── auth/          # auth API
│   └── admin/         # admin-panel API
├── stores/            # Pinia stores: auth, drawer, navigation, services
├── constants/         # static config grouped by domain
│   ├── common/        # app-wide (permissions, regex, menus, drawersList, tables, ...)
│   ├── gateway/ wallet/ setting/ support/ admin/ openBanking/
│   └── errorFieldMapping/
├── utils/             # pure helpers (formatting, validation, numbers, error messages)
├── plugins/           # axios instances + interceptors, i18n setup
├── classes/           # TableTemplateFactory (legacy table rendering)
├── lang/              # i18n messages (fa is primary)
└── assets/            # styles (main.css, custom.css), fonts (IRANYekanX), images
```

Placement rules:

* A page's own logic and sub-components belong to that page (`pages/<route>` + `components/pages/<route>`).
* `composables/`, `services/`, `constants/`, `utils/` hold logic used by more than one page, or domain logic that is clearly reusable. Domain-specific constants go in the matching domain folder (`constants/gateway/...`), not in `common/`.
* API calls go through `services/` — never call axios directly from a component. See [API and Data Fetching](../development/api-and-data-fetching.md).
* Ownership is decided by responsibility, not by where code happened to be written first. When page code becomes needed elsewhere, move it to the shared folder and remove page-specific assumptions/naming.

---

## Routing and Layouts

* Routes are generated from `src/pages`. Nested folders + `index.vue` produce nested routes (e.g. `pages/gateways/[id]/setting/index/fees.vue`). `[id]` is a param, `[[id]]` optional, `[...path]` catch-all.
* Page metadata is set with `definePage()`:

  ```js
  definePage({
      name: "users",
      meta: { layout: "auth" }, // omit for the default layout
  });
  ```

* Layouts live in `src/layouts`: `default` (header + aside + drawer host + mobile nav), `auth`, `onboarding`, `wizzard`.
* `router/index.js` owns:
  * manual redirects added through `extendRoutes` (legacy `/services/...` URLs, `/enamad`);
  * route permissions — map a route **name** to required permissions in `routePermissions` (`PERMISSIONS` from `constants/common/permissions.js`);
  * the global `beforeEach` guard: aborts in-flight requests, loads the user profile and gateways, enforces login/onboarding/permission access, normalizes `_` → `-` in params.
* `router/middlewares.js` owns access-redirect rules (`resolveAccessRoute`) for login / auth / onboarding / tickets / new-service.

When adding a page: create the file under `pages/`, set `definePage` (name, layout if not default), and register permissions in `routePermissions` if needed.

---

## Component Structure

`src/components` contains **two generations** of components:

```text
components/
├── global/      NEW   Base* primitives (BaseForm, BaseFormTextInput, BaseModal, ...)
├── common/      NEW   app-wide composite components (AlertMessage, AddressCard, LogoutModal, ...)
├── template/    NEW   layout/shell pieces, The* prefix (TheOnboardingHeader, ...)
├── pages/       page-specific components, mirrored by route
│
├── atoms/       LEGACY  P* primitives (PButton, PIcon, PFormTextInput, ...)
├── molecules/   LEGACY  P* composites, table system, drawers, layout shell (PHeader, PAside, ...)
│
└── icons/       SVG icon components, rendered through <PIcon name="..." />
```

### New Structure — what to build with

All **new** UI must use and extend the new structure:

| Folder | Contents | Naming |
| --- | --- | --- |
| `global/` | Low-level, product-independent design-system primitives, mostly form controls (`BaseForm` + `BaseForm*` inputs, `BaseModal`, …) | `Base*` (`PageBackButton` is the one exception) |
| `common/` | Reusable application components built from primitives (`AlertMessage`, `AddressList`, …) | Descriptive name, no prefix |
| `template/` | Shell/layout parts used once per layout | `The*` |

**The full catalog (what each component is, its props/slots/events, and when to use it) is in [Design System](../development/design-system.md#2-new-structure-components-use-these-for-new-ui).**

Rules:

* **Reuse before creating.** Check the [Design System catalog](../development/design-system.md) first. If an existing component is close, extend it with a prop or slot instead of hand-rolling UI or duplicating it.
* **Forms** use `BaseForm` + `BaseForm*` inputs. Validation is provide/inject through `useFormValidation.js`: `BaseForm` provides, each input registers itself and validates via `isRequired`, `minLength`, `validation`, etc. `BaseForm` emits `submit` only when all fields are valid and exposes `validate` / `isValid`.
* Inputs use `defineModel` (`v-model`), floating labels, `prepend`/`append` slots, and Tailwind + DaisyUI classes.
* New `Base*` primitives go in `global/`; they must not depend on page-specific code, stores, or services.
* There is **no `Base` replacement yet for `PButton`, `PIcon`, the table system, or the drawer system** — keep using the legacy ones for those (new components such as `BaseFormTextInput` themselves use `PButton` and `PIcon`).

### Legacy Structure — what you need to know

Everything prefixed with `P` in `atoms/` and `molecules/` is the original structure. It is still widely used and will be migrated over time.

* **Do not create new `P*` components** or add new features to legacy components that already have a `Base*` equivalent.
* When editing an existing screen, keep its legacy components unless the task is a migration; do not migrate incidentally. When you touch a form substantially, prefer migrating it to `BaseForm` + `BaseForm*`.
* Some legacy pieces are **still the standard** because no `Base*` replacement exists yet: `PButton`, `PIcon`, the table system (`PTableWrapper`), the drawer system (`PDrawer` + `drawersList.js`), and the layout shell (`PHeader`, `PAside`, …).
* **Which legacy component is still standard, which is replaced (and by what), and which is unused** is listed per component in [Design System → Legacy `P*` Components](../development/design-system.md#3-legacy-p-components-atoms-molecules).
* Legacy inputs validate through emitted `register`/`unRegister` events and `useFormValidationDeprecated`; this does **not** interoperate with `BaseForm`. Do not mix legacy and Base inputs in one form.

### Page Components (`components/pages`)

* Folder mirrors the route/feature: `components/pages/<feature>/...` (e.g. `pages/gateway/setting/payment-split/`, `pages/tickets/new/actions/`).
* Not auto-imported — import explicitly with `@/components/pages/...`.
* Private to their feature. If another feature needs one, promote it to `common/` (or `global/`) and make it feature-independent.
* Build them from new-structure components.

### Icons

* Icons are Vue SVG components in `components/icons/` (country flags in `icons/flags/`).
* Render them with `<PIcon name="FileName" />`; `PIcon` resolves `components/icons/<name>.vue` via `import.meta.glob`.
* Add a new icon by adding a `.vue` file there. See [SVG and Icon Standards](../development/svg-and-icons.md).

---

## Styling

Tailwind CSS 3 + DaisyUI 4 with a custom `light` theme, RTL. Colors, typography, breakpoints (`sm` = `md` = `lg` = 1024px), base CSS classes, and known styling issues are documented in [Design System → Foundations](../development/design-system.md#1-foundations).

---

## Summary

```text
New UI          → global/ (Base*)  +  common/  +  template/ (The*)
Feature UI      → components/pages/<feature>/  (explicit import)
Still standard  → PButton, PIcon, table system, drawer system, layout shell
Legacy (P*)     → know it, keep it when not migrating, never extend it with new P* components
Logic           → composables/ · services/ (API) · stores/ (Pinia) · constants/<domain>/ · utils/
```
