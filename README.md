# Tabdeal Frontend Assessment

A Nuxt 4 frontend for browsing Rick and Morty characters. The assessment calls for a searchable, paginated list and a character detail page with episode and location information. Both pages must render on the server and adapt to mobile and desktop.

## Local development

Use Node.js 22.22.3 or later in the Node 22 line, Node.js 24.15.0 or later in the Node 24 line, or Node.js 26 and later. This repository pins Yarn 1 in `package.json`.

```sh
corepack enable
yarn install --frozen-lockfile
yarn dev
```

Open [localhost:3000](http://localhost:3000). The app renders the catalog shell at `/`. The searchable list and detail pages are added in later steps.

```sh
yarn lint
yarn typecheck
yarn build
yarn preview
```

The public Rick and Morty API requires no API key. See the [API guide](docs/development/api-and-data-fetching.md) for request conventions and the [deployment guide](docs/operations/deployment.md) for the planned Netlify demo.

Start at the [project documentation](docs/README.md) for architecture, design, and verification.
