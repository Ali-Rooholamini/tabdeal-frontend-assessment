# Performance Standards

## Requests and Rendering

- Render initial list and detail content in the server response. Verify that hydration reuses that data and client-side navigation requests only the intended results.
- Paginate using the API and key rendered lists by stable IDs. Submit the initial search on user intent. If search later runs while typing, debounce input and protect against stale responses.
- Load episode and location data concurrently after the character request. Batch episode lookups and keep the SSR payload focused on fields the page renders.
- Measure before introducing additional caching. Follow the [cache decision](../development/api-and-data-fetching.md#the-cache-decision).

## Images and Bundle Size

- Use `NuxtImg` for character images with reserved dimensions and responsive sizes. Allowlist the source domain when configuring transformations.
- Render the first catalog image eagerly for Largest Contentful Paint. Reserve the other image frames in SSR and mount each image when its frame enters the viewport. Where IntersectionObserver is unavailable, use native lazy loading.
- Keep the image skeleton in the reserved frame until the image loads. Respect reduced-motion preferences and leave a static fallback if retries are exhausted.
- If a list image fails, keep its card dimensions and retry while the image is visible. Wait at least 5, 15, 30, and 60 seconds after successive failures, then stop after four retries. Add up to one second of jitter to spread retries. The image error event cannot distinguish HTTP 429 or read its `Retry-After` header.
- Keep layout dimensions stable between placeholders and loaded images. Use the existing runtime and packages where they cover the requirement. Inspect build warnings and dependency growth when changes affect the initial page.

## Verification

Use the browser Network panel to check requests, payload size, and image delivery. Run Lighthouse on a production preview or demo and review Largest Contentful Paint and Cumulative Layout Shift. Check both assessment routes on mobile and desktop. Record the observed results and environment.

[Nuxt Image documentation](https://image.nuxt.com/) · [Netlify Image provider](https://image.nuxt.com/providers/netlify)
