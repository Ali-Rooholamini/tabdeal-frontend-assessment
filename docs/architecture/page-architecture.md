# Page Architecture and Data Flow

## The Page as Orchestrator

The page in `app/pages/` owns its route inputs, data fetching, page-level state, and the coordination of its sections. Services own the HTTP contract. Components receive data and status through props, handle local UI behavior, and emit the actions the page needs to handle.

```text
                  ┌──────────────────────────────────────┐
                  │           PAGE (app/pages)           │
                  │  services · useAsyncData · route     │
                  │  page state · orchestration          │
                  └──────────────────┬───────────────────┘
                      props ↓        │        ↑ emits
             ┌───────────────────────┼───────────────────────┐
             ↓                       ↓                       ↓
  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
  │  Character Search  │  │   Character Grid   │  │     Pagination     │
  └────────────────────┘  └────────────────────┘  └────────────────────┘
                   components/pages/CharacterList/
                    (+ shared global/ and common/)
```

### Separation of Concerns at the Page Layer

Extract a section when it has substantial markup or logic, a distinct responsibility, or a reason to evolve or be reused independently. For example, the detail header, episode list, and location section have separate rendering responsibilities. A short piece of help text can stay in its parent.

Give each page-specific component its own folder under `app/components/pages/<PageName>/<Component-Name>/`. Check `app/components/global/` and `app/components/common/` first for UI shared by both pages. See [Component Structure](./project-structure.md#component-structure).

### Page Layout and PageContainer

Use one shared `PageContainer` around the entire page, including its header and content. Its slots cover a shared top row (`#top-left` and `#top-right`), content before and after the main area (`#before-content` and `#after-content`), and the main content (default slot). Use `as="main"` when the container owns the page's main landmark. For a full-width header, use `fluid` on the page container and constrain the inner sections with the page's measured content width and gutters.

Keep decisions about which page actions to show in the route component. For example, the detail page supplies its back link and destination. Use a Nuxt layout when several routes share a persistent shell.

### API Requests and Component Events

1. The page validates its input, calls the service, and handles loading, empty, error, and retry states. See [API and Data Fetching](../development/api-and-data-fetching.md) for SSR and request lifecycle.
2. The page passes data and status to its sections as props.
3. Each section renders its portion and emits user intent. The page resolves that intent into route changes or requests.

```text
Page ── request ──> Service ── request ──> API
  ↑                                       │
  └────────────────── data ───────────────┘
  │
  ├── props ──> Component (rendering and local UI behavior)
  └<── emit ───┘ (user action or changed input)
```

For example, the search form emits the submitted text. The page updates the URL, resets the page number, and lets the route-driven request load the corresponding result. Pagination follows the same flow. This keeps request timing, cancellation, and errors with one owner.

### Nested Routes and Request Ownership

If a later feature needs nested routes, the parent page fetches the entity shared across its children and renders the child through `NuxtPage`. Pass shared data through component props when possible. A child fetches data specific to its own route and asks the owner when shared data needs refreshing.

An independent component can own a request when that request is its primary responsibility and the flow has its own lifecycle. Explain the boundary in the change and use the same service and lifecycle rules. Keep the character list and detail requests with their pages.

### Avoiding Excessive Prop Drilling

When props or events pass through several layers, check whether a section can live closer to its page, whether intermediate components have a clear role, and whether the data passed down can be narrower. Use a store for data shared independently across routes. Provide/inject fits a scoped component contract such as a form and its fields. For excessive nesting driven by design, review the section structure before adding state infrastructure.

## Character List

- Keep the submitted query and page number in the route, for example `/?q=rick&page=2`. Validate query values consistently on the server and client. Keep text being edited in local form state.
- Submit search by the Search button or Enter. Send the name filter to the API so it applies to the whole catalog. Reset to page 1 on a new search and use API pagination metadata.
- Show a loading state during navigation, a dedicated state for no matches, and a recoverable error for failed requests. Handle invalid or out-of-range page numbers deliberately.
- Scroll to the top as soon as the catalog page number changes.
- Give every character card a link to its detail page. Preserve the list query and page when the user returns from a card. Give details opened directly a back link to `/`.
- The logo returns to `/` without carrying search or pagination query parameters.

## Character Details

- Validate the numeric character ID. A missing character should return a 404, including on a direct server request. An upstream failure should remain distinguishable from a missing character.
- Render the character header on the server for direct entry. Client navigation shows the shell while the character loads. Start related episodes and current location requests concurrently on the client after the character is available. Give each section its own skeleton, error, and retry state.
- Use the returned fields for character information. Compare the final design with the source data before deciding whether to show Origin in addition to the current location.

## Shared State

Use the URL for shareable navigation state and Nuxt async data for route-owned API results. Extract a composable when reactive behavior is reused or can be understood independently. Introduce a store when there is a specific cross-route state requirement.

See [API and Data Fetching](../development/api-and-data-fetching.md) for typed services, SSR, and request lifecycle rules.
