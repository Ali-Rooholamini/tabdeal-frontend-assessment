# SVG and Icon Standards

> **Status:** Active
> **Scope:** Icon components in `src/components/icons`, rendering through `PIcon`, adding icons, color behavior (`currentColor`), sizing, flags, and brand graphics.
> **Related:** [Project Structure](../architecture/project-structure.md), [Components](./components.md)

## How Icons Work Here

Icons are **Vue single-file components**, one SVG per file, not `.svg` assets:

```text
src/components/icons/
├── Trash.vue, Add.vue, Copy.vue, Wallet.vue, ...   (~144 UI icons)
├── PaystarBrand.vue                                (brand logo, imported directly)
└── flags/                                          (country flags, lazy-loaded)
```

They are rendered by name through the legacy-but-standard `PIcon` atom:

```vue
<PIcon name="Trash" class="w-5 h-5 text-error" />
<PIcon :name="button.icon" />   <!-- names often come from constants/props -->
```

`PIcon` (`components/atoms/PIcon.vue`) resolves `components/icons/<name>.vue` with `import.meta.glob(..., { eager: true })`:

* `name` is the **exact file name without `.vue`**, and it is case-sensitive (`"Trash"`, `"eye-outline"`).
* An unknown name renders the text `Not Found`. Check the file exists before using a name.
* Because the glob is eager, **every icon in the folder is bundled** whether it is used or not. Add icons only when needed, and delete icons that are no longer referenced anywhere. Remember that names can come from constants such as `constants/common/linksGroup.js`.

Exceptions:

* **Country flags** are rendered through `PCountryFlag` (`molecules/PCountryFlag.vue`), which lazy-loads `icons/flags/<country>.vue` and falls back to `flags/other.vue`.
* **Brand graphics** (e.g. `PaystarBrand`) are imported directly as components where used.
* Raster images (`.webp`, `.avif`) belong in `src/assets/images`, not in `icons/`. Format and size rules: [Performance → Media](../quality/performance.md#media).

## Icon File Format

An icon file is a template containing only the SVG:

```vue
<template>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M6 12H18"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
    </svg>
</template>
```

Rules:

* **No `<script>` and no `<style>`.** An icon is static markup.
* **Keep the `viewBox`.** Without it the icon cannot scale.
* **File name:** PascalCase, matching the design-system icon name (`ArrowRight.vue`, `TickCircleFill.vue`). A few legacy kebab-case files exist (`eye-outline.vue`, `document-copy.vue`, `clipboard-tick-outline.vue`, `eye-slash-outline.vue`). Do not add new kebab-case files, and do not rename existing ones without updating every `name="..."` reference.
* **Check for an existing icon first.** Search `components/icons` before adding one, because near-duplicates already exist (`Eye` / `eye-outline`, `EyeSlash` / `eye-slash-outline`).
* Clean exported SVGs: remove `id`s, `<title>`, editor metadata, `clip-path`/`mask` that is not needed, and empty `<defs>`.

## Color: Use `currentColor`

Icons must inherit their color from the surrounding text color, so the same icon works in any context:

```xml
stroke="currentColor"   <!-- outline icons -->
fill="currentColor"     <!-- solid icons -->
```

Color is then set by the consumer: `<PIcon name="Info" class="text-info/75" />`.

* Nearly all current icons already use `currentColor`. New icons must too.
* **Fixed colors** (`fill="#..."`) are allowed only for icons whose color is part of their identity: brand logos, flags, multi-color illustrations. Do not hard-code a theme color such as primary or error into a UI icon.

### No Gradients

Icons must not use SVG gradients (`<linearGradient>` / `<radialGradient>` referenced by `fill="url(#...)"` or `stroke="url(#...)"`) unless the design explicitly requires it. Gradients cannot inherit color, and duplicate gradient `id`s across inlined icons collide in the DOM.

When an exported icon contains a gradient:

1. Remove the gradient definitions, and remove `<defs>` if it is left empty.
2. Replace `stroke="url(#...)"` / `fill="url(#...)"` with `currentColor`.

```xml
<!-- Before -->
<path d="..." stroke="url(#paint0_linear)" />
<defs><linearGradient id="paint0_linear">...</linearGradient></defs>

<!-- After -->
<path d="..." stroke="currentColor" />
```

## Sizing

The SVG's `width` / `height` attributes are only the default size. Size icons with Tailwind classes on `PIcon` (`class="w-6 h-6"`), because CSS overrides the attributes. Do not create copies of an icon just to get a different size.

## Accessibility

Icons are decorative by default. When an icon is the **only** content of a button, give the button an accessible label (`aria-label`) rather than relying on the icon.
