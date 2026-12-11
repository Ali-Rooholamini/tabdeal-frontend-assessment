# Deployment

Both assessment pages require runtime SSR, including direct requests to a character detail route. Netlify is the planned demo host.

## Production build

Use the Node version required by `package.json` and the locked Yarn dependencies.

```sh
yarn install --frozen-lockfile
yarn build
yarn preview
```

Preview the Nitro build locally. Use the server build for the hosted demo so request URLs can be rendered at runtime.

## Netlify

- Link the assessment repository and select the intended deployment branch. Use `yarn build` and confirm Nuxt/Nitro detection. Verify the publish directory and server function from the provider's actual build output.
- Check that the selected Node version meets the repository's engine constraints and the project fits the account's free usage limits.
- Configure the image provider and remote domain, then verify image responses on the deployed site. The Rick and Morty API requires no secret. Document any deployment-specific runtime variables in `.env.example` when needed.

## Release verification

Request the home page, a filtered or paginated URL, and a character detail URL. Inspect the initial HTML for rendered character content in the page markup. Verify direct reload, a missing character, back navigation, responsive layout, and image loading in the browser. Link the verified demo in the README when it is available.

[Nuxt deployment on Netlify](https://nuxt.com/deploy/netlify) · [Netlify credit-based plans](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Nuxt Image provider for Netlify](https://image.nuxt.com/providers/netlify)
