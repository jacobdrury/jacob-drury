# Portfolio site

Jacob Drury's portfolio. It is a static [Astro](https://astro.build) site styled with [Tailwind CSS](https://tailwindcss.com).

The site is one page. It shows the career as a request trace, with each role as a span on a timeline.

## Getting started

[proto](https://titon.dev/proto/docs) 0.65.3 or later installs the Node, npm and moon versions pinned in `.prototools`.

```sh
proto trust
proto install
npm ci
moon run :dev
```

`proto trust` lets proto apply the `[env]` and `[plugins.tools]` settings in `.prototools`. moon gets the `[env]` settings only when it runs through `~/.proto/shims`, so put that directory ahead of `~/.proto/bin` on your `PATH`.

The dev server runs at http://localhost:4321.

| Command | Action |
| :-- | :-- |
| `moon run :dev` | Start the dev server |
| `moon run :build` | Build the site to `dist/` |
| `moon run :preview` | Serve the built site |
| `moon run :preview-cloudflare` | Serve it with Cloudflare's headers |
| `moon run :check` | Lint and check formatting with Biome |
| `moon run :typecheck` | Check types with `astro check` |
| `moon run :format` | Format all files |
| `moon run :deploy` | Deploy to Cloudflare. CI does this on `main` |

Tasks are defined in `moon.yml`, not in `package.json`. CI runs `check`, `typecheck` and `build` on every pull request.

## Changing content

Jobs, projects and links are in `src/data/profile.ts`. List roles oldest first. The page shows them newest first.

`public/share.png` is the preview image for shared links. It is a screenshot of the timeline, so replace it when a role changes.

## Hosting

Cloudflare Workers serves the site as [static assets](https://developers.cloudflare.com/workers/static-assets/).

- `wrangler.jsonc` sets how the built files are served. `moon run :deploy` builds and uploads them.
- `infrastructure/cloudflare` is an OpenTofu project for the domain, the `www` redirect and the R2 bucket that holds its state. `moon run cloudflare:plan` shows changes and `moon run cloudflare:apply` makes them.

CI deploys both from `main`. On pull requests it uploads a preview and shows the infrastructure plan.

Secrets are in the `Portfolio` vault in 1Password. Local tasks read them with `op`. CI reads them with a service account token, saved in GitHub as `OP_SERVICE_ACCOUNT_TOKEN`. Deploys are off while that secret is missing.

| 1Password item | Fields | Access |
| --- | --- | --- |
| Cloudflare API token | `credential` | Account: Workers Scripts and Workers R2 Storage. Zone `jacobdrury.com`: DNS, Workers Routes and Dynamic URL Redirects. All set to Edit. |
| R2 tofu state | `access key id`, `secret access key` | Object Read & Write on the `jacob-drury-tofu-state` bucket |
