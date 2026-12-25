# Portfolio site

Jacob Drury's portfolio. It is a static [Astro](https://astro.build) site styled with [Tailwind CSS](https://tailwindcss.com).

The home page links to three proposed designs: `/climb`, `/desk` and `/planets`. One of them will become the site.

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
| `moon run :check` | Lint and check formatting with Biome |
| `moon run :typecheck` | Check types with `astro check` |
| `moon run :format` | Format all files |

Tasks are defined in `moon.yml`, not in `package.json`. CI runs `check`, `typecheck` and `build` on every pull request.

## Changing content

All three designs read jobs, projects, quotes and links from `src/data/profile.ts`. The questions in the Desk design are in `src/data/threads.ts`.

## Hosting

GitHub Pages serves https://jacobdrury.com from the root of the `master` branch, which still holds the old 2023 site. This Astro site doesn't deploy yet. `public/CNAME` keeps the custom domain if Pages later serves the build output.
