# Portfolio site

Jacob Drury's portfolio. It is a static [Astro](https://astro.build) site styled with [Tailwind CSS](https://tailwindcss.com).

The site is one page. It shows the career as a request trace, with each role as a span on a timeline.

## Getting started

[proto](https://moonrepo.dev/docs/proto) installs the Node, npm and moon versions pinned in `.prototools`.

```sh
proto install
npm ci
moon run :dev
```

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

Jobs, projects, quotes and links are in `src/data/profile.ts`. List roles oldest first. The page shows them newest first. The Pulsar bullets are placeholder text for now.

`public/share.png` is the preview image for shared links. It is a screenshot of the timeline, so replace it when a role changes.

## Hosting

GitHub Pages still serves the old site at https://jacobdrury.com from the root of `master`. Don't merge this branch into `master`, because Pages would publish the source files.

The new site is set up for [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/) in `wrangler.jsonc`. It deploys to a `workers.dev` test address until launch.

CI deploys `main` and uploads a preview for each pull request. It needs two settings in the GitHub repository:

- A variable named `CLOUDFLARE_ACCOUNT_ID`. Deploys are off while it is missing.
- A secret named `CLOUDFLARE_API_TOKEN`. Limit it to Workers Scripts: Edit on that account, plus Workers Routes: Edit on the `jacobdrury.com` zone.
