# Performance Standards

> **Status:** Active
> **Scope:** Performance expectations for tables, filters, requests, bundle size, media, charts, lifecycle cleanup, performance targets, and how to check a change.
> **Related:** [API and Data Fetching](../development/api-and-data-fetching.md), [Deployment](../operations/deployment.md), [SVG and Icon Standards](../development/svg-and-icons.md)

Performance is part of feature completion, especially for transaction/settlement tables, filters, charts, and file uploads.

## Lists and Tables

* Paginate on the server. Use the table system's pagination (`PTableWrapper` / `PPagination`, `page` + `perpage` query) and do not render unbounded API results.
* Use stable `:key`s from the data (id/hashid), not array indexes, for lists that change.

## Requests

* Debounce requests triggered by typing (search, filter inputs) with `debounce` from `@/utils/debounce`.
* Avoid duplicate requests: use the `useLoading()` guard (`if (isLoading.value) return;`).
* Protect same-page races (filters, pagination, period changes) so an older response cannot overwrite a newer one. See [API and Data Fetching → Cancellation](../development/api-and-data-fetching.md#cancellation).
* Cache a response only after [the cache decision](../development/api-and-data-fetching.md#the-cache-decision) (research, report, developer approval), always with an explicit TTL.

## Bundle Size

* Pages are code-split per route automatically by `unplugin-vue-router`. Do not import page components into shared code.
* All `node_modules` code goes into a single `vendor` chunk, except `vue3-apexcharts`, which has its own `apexcharts` chunk and is loaded only through `defineAsyncComponent` where a chart is used (`ServiceStatsChart`). Keep it that way: a static import or a global `app.use` would pull it back into the initial load. Think twice before adding a dependency: prefer `@vueuse/core` and existing utilities, and import only what you use.
* Load heavy or rarely shown pieces (charts, QR generation, emoji picker, date picker) with `defineAsyncComponent` or a dynamic `import()` when they are not needed on first render.
* Do not add more eager `import.meta.glob(..., { eager: true })`. The existing one in `PIcon` already bundles every icon. Add icons only when used and delete unused ones.
* The build warns above 700 kB per chunk. Treat a new warning as a problem to investigate, not a limit to raise.

## Media

Images are usually the largest files a page downloads. Many merchants use the panel on mobile data, so every kilobyte counts.

### Format and size

* **Format:** use `.webp` for raster images in `src/assets/images`. `.avif` is also allowed. Use SVG for icons and simple illustrations ([SVG and Icon Standards](../development/svg-and-icons.md)). Do not add new `.png`, `.jpg`, or `.gif` files.
* **Dimensions:** export the image at the size it is displayed, and at most 2× that size for high-density screens. A logo shown at 48 px does not need a 5000 px source.
* **File size:** keep each image under **100 KB**. If an image must be larger than **200 KB**, say why in the MR description.
* **Animations:** do not use animated GIFs. They are often 5–10× larger than the same animation in another format. Use an animated `.webp`, or a muted, looping `<video>` (`autoplay muted loop playsinline`) with an MP4/WebM file.

### Loading

* **Hidden content still loads.** `BaseModal` keeps its slot mounted while it is closed, so an `<img>` or `<video>` inside it downloads as soon as the page opens. Wrap heavy media in `v-if` bound to the open state (for example `v-if="isGuideOpen"`), so it loads only when the user opens it. This also restarts an animation from its first frame on each open. The same applies to any container that only hides its content (tabs, collapses, `v-show`). `PDrawer` templates already render only while the drawer is open.
* **Lazy-load images below the fold:** add `loading="lazy"` to images the user does not see on first render.
* **Do not lazy-load the main image of the first screen** (for example the dashboard banner). Lazy-loading it delays the page's largest paint.
* **Reserve the space:** give every image explicit `width`/`height` or an aspect-ratio class (`aspect-video`, `aspect-[4/3]`), so the layout does not jump when it loads.

```vue
<BaseModal v-model:open="isGuideOpen">
    <img
        v-if="isGuideOpen"
        :src="guideAnimation"
        alt="آموزش"
        width="480"
        height="270"
        class="w-full h-auto rounded-2xl"
    />
</BaseModal>
```

## Rendering and Cleanup

* Avoid expensive calculations in templates. Move them to `computed` or helpers.
* Timers, event listeners, `ResizeObserver`s, intervals (countdowns, OTP timers), and third-party instances (ApexCharts, Swiper) must be disposed on unmount. Prefer `@vueuse/core` helpers, which clean up automatically.

## Targets

These are the [Core Web Vitals](https://web.dev/articles/vitals) "good" thresholds, measured at the 75th percentile of page loads. Use them as the goal when you check a page:

| Metric | Measures | Good |
| --- | --- | --- |
| LCP (Largest Contentful Paint) | how fast the main content appears | ≤ 2.5 s |
| INP (Interaction to Next Paint) | how fast the page responds to clicks and typing | ≤ 200 ms |
| CLS (Cumulative Layout Shift) | how much the layout jumps while loading | ≤ 0.1 |

## Checking Your Change

For a change that adds media, a dependency, or a heavy component:

1. Read the chunk sizes in the `yarn build` output and compare them with `paystar-dev`. A new 700 kB warning is a problem to fix.
2. Open the page in Chrome DevTools → **Network**, with **Disable cache** on and throttling set to **Slow 4G**. Check what downloads before the user does anything, and how large it is.
3. For a visible page change, run **Lighthouse** (mobile) in DevTools and compare LCP, CLS, and the "Properly size images" and "Defer offscreen images" audits with `paystar-dev`.
4. Say in the MR description which of these checks you ran.
