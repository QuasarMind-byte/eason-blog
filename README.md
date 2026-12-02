# Grimorio

A fast, multilingual blog theme for Astro, built for writing of any kind: guides, notes, essays, or a dev log. Chinese, English, and Spanish out of the box, light/dark themes, full-text search, comments, and social images generated at build time. No client-side framework runs the page: Vue powers only the few interactive islands, everything else ships as static HTML.

**[Live demo](https://grimorio-astro.pages.dev)** · built with [Astro](https://astro.build), [Vue](https://vuejs.org) and [Tailwind CSS](https://tailwindcss.com).

> Grimorio ships with example posts and copy so you can see every feature working. Replace them with your own — see [Make it yours](#make-it-yours).

## Features

- **Multilingual.** Chinese at `/`, English at `/en/`, and Spanish at `/es/`, with a language menu that keeps you on the same page. Change the default or add/drop a language from one config file.
- **Writing-first.** Markdown posts with categories, tags, a monthly archive, and pagination. Pair a post across languages by giving both files the same name.
- **Reading experience.** Reading progress bar, sticky table of contents, related posts, image lightbox, and copy buttons for code blocks.
- **Home carousel.** Up to five posts marked `carousel: true` in their frontmatter rotate automatically, with keyboard-accessible controls that pause on hover or focus. When nothing is marked, featured and newest posts fill the slides.
- **Search.** Client-side full-text search over every post, opened with `Ctrl` / `⌘ + K`.
- **Comments and analytics.** Optional Giscus comments and Umami/Google Analytics, enabled from `src/site.config.json`.
- **Light and dark.** Theme toggle that respects the system preference and `prefers-reduced-motion`, with no flash on load.
- **Generated images.** Each post gets a 1200×630 social card and a wide hero banner rendered from its title and category at build time — no design work per post. Drop an image in `src/assets/banners/` to override the banner for a specific post.
- **SEO without the busywork.** Per-page canonical URLs, `hreflang`, Open Graph and Twitter tags, JSON-LD structured data, a `sitemap.xml` with real `lastmod` dates, per-language RSS, `robots.txt`, and an `llms.txt` summary for AI crawlers.
- **Fast by default.** Static output, inlined critical CSS, hover prefetching, and self-hosted fonts. A clean build scores 100 across the board in Lighthouse.
- **Tested.** A Playwright suite covers navigation, search, theming, i18n, and metadata on both desktop and mobile viewports.

## Tech stack

Astro 7 · Vue 3 (islands only) · Tailwind CSS 4 · TypeScript · Satori + Sharp for image generation · Playwright for tests.

## Quick start

You need **Node.js 24** (22.12 minimum) and **pnpm 10.33**.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:4321>.

| Command         | What it does                                    |
| --------------- | ----------------------------------------------- |
| `pnpm dev`      | Start the dev server                            |
| `pnpm build`    | Type-check, then build to `dist/`               |
| `pnpm preview`  | Serve the production build locally              |
| `pnpm check`    | Type-check Astro, Vue, and TypeScript           |
| `pnpm test`     | Build and run the browser tests                 |
| `pnpm format`   | Format the codebase with Prettier               |

## Project structure

```
src/
├─ assets/            Avatar (and optional per-post banner overrides)
├─ components/        Vue islands + Astro layout pieces
├─ content/posts/     Your posts, as zh/, en/, and es/ Markdown
├─ data/              Category and projects data
├─ i18n/              UI strings (zh.json, en.json, es.json) + language config
├─ layouts/           Base and blog layouts
├─ lib/               Image generation, post helpers
├─ pages/             Routes, feeds, sitemap, OG/banner endpoints
└─ styles/global.css  Theme colors and base styles
public/               Favicons, fonts, static SVGs
```

## Make it yours

Everything you'll normally touch lives in a handful of files:

| What                        | Where                                                    |
| --------------------------- | -------------------------------------------------------- |
| Site name, author, nav, links | `src/site.config.json`                                 |
| All interface text          | `src/i18n/zh.json`, `en.json`, `es.json`                 |
| Avatar                      | `src/assets/avatar.png` (optimized WebP is generated)    |
| Theme colors                | `src/styles/global.css` (`:root` and `:root.dark`)       |
| Posts                       | `src/content/posts/zh/`, `en/`, `es/`                    |
| Announcement card            | `src/content/announcements/zh.md`, `en.md`, `es.md`      |
| Projects page               | `src/data/projects.ts`                                   |
| Production domain           | `SITE_URL` in `.env` (see `.env.example`)                |

After cloning, delete the example posts in `src/content/posts/` and the favicons in `public/` you want to replace, then set your domain so the canonical URLs, feeds, sitemap, and social images point at the right place.

### Writing a post

Create `src/content/posts/<lang>/<slug>.md`. Posts can also live in nested folders: `src/content/posts/zh/nginx/Nginx课件.md` is served at `/posts/nginx/nginx课件/`, and non-default languages keep their prefix (`/en/posts/...`). Use the **same path** in `zh/`, `en/`, and `es/` so the language menu links the versions together.

Markdown images can be relative to the post file. Put them next to it (for example `zh/nginx/images/photo.png`) and reference them as `![alt](images/photo.png)`; Astro resolves, optimizes, and emits them automatically.

```yaml
---
title: "My post"
description: "One or two sentences. Used for SEO and the social card."
date: 2026-09-20
lang: en # must match the folder
category: notes # guides | notes | stories
tags: ["Guides", "Astro"]
featured: false # featured posts are highlighted on the home page
carousel: false # set true to place this post in the home carousel (max 5)
draft: false # drafts are excluded from the build
updated: 2026-10-01 # optional: last-reviewed date, used in the sitemap
---
```

The body is standard Markdown: headings, tables, fenced code (with a copy button and syntax highlighting), blockquotes, and images all work. For diagrams, drop an SVG in `public/` and reference it with a `<figure class="diagram">`.

### Announcement card

The announcement card appears in the left sidebar. Each language has its own Markdown file in `src/content/announcements/`; edit the body with any Markdown you like and change the `title`. Set `active: false` in the frontmatter to hide the card without deleting it.

On screens 760px wide or narrower the announcement drops down from the top as a dismissible panel instead, since the sidebar is hidden. It is shown once per browser session: closing it (or simply reloading the page) keeps it hidden until the browser tab is closed.

```yaml
---
title: "Site announcement"
active: true
---
```

### Renaming categories

The three example categories are `guides`, `notes`, and `stories`. To change them, edit the list in `src/data/post-options.ts`, the enum in `src/content.config.ts`, and the `category.*` labels in all three `src/i18n/*.json` files.

### Changing languages

Languages are declared in `src/i18n/index.ts` (`languages` and `defaultLanguage`). To run the site in a single language, keep one entry; to swap the default, change `defaultLanguage`. Keep the sitemap locales in `astro.config.mjs` in sync, and add a matching folder under `src/content/posts/` plus an entry in `src/site.config.json` for the author name and keywords.

### Comments

Comments use [Giscus](https://giscus.app), which stores discussions in GitHub. Enable Discussions on your repository, install the Giscus app, then paste the generated `repo`, `repoId`, `category`, and `categoryId` into `comments.giscus` in `src/site.config.json`. While `repo` or `repoId` is empty, no comments section is rendered.

### Analytics

Set `analytics.provider` in `src/site.config.json` to `umami` or `googleAnalytics` and fill in the matching credentials (`umami.src` + `umami.websiteId`, or `googleAnalytics.measurementId`). With `"none"`, nothing is loaded.

## Deployment

The site is fully static — any host that serves a folder works (Cloudflare Pages, Netlify, Vercel, GitHub Pages, a plain bucket). Set `SITE_URL` to your production origin before building so metadata is correct.

### Cloudflare Pages

1. Push the repo to GitHub.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Build settings:

   | Field                  | Value        |
   | ---------------------- | ------------ |
   | Framework preset       | Astro        |
   | Build command          | `pnpm build` |
   | Build output directory | `dist`       |

4. Add `SITE_URL=https://yourdomain.com` under **Settings → Environment variables**, then add your domain under **Custom domains**.

Cloudflare reads the Node version from `.node-version` and pnpm from `package.json`. Every push to `master` ships a new version.

### Netlify

1. Push the repo to GitHub.
2. In Netlify: **Add new site → Import an existing project** and pick the repo.
3. Build settings come from the committed `netlify.toml` (`pnpm build`, publish `dist`, Node 24, pnpm 10.33.0), so the defaults Netlify detects do not need to be changed.
4. Production builds fall back to Netlify's `URL` environment variable for `SITE_URL`. Set `SITE_URL=https://yourdomain.com` under **Site configuration → Environment variables** if you use a custom domain, then add the domain under **Domain management**.

Netlify reads the Node version from `.node-version` / `netlify.toml` and the pnpm version from `packageManager` in `package.json`. Every push to `master` ships a new version.

## Credits

Grimorio is based on [Kanade-Astro](https://github.com/sudoriaa/Kanade-Astro) by sudoriaa, reworked and extended (design, i18n defaults, content, and features).

IBM Plex Sans, IBM Plex Mono, and Noto Sans SC are used under the SIL Open Font License; the license texts live in `public/fonts/licenses/`.

The example post images are photos from [Unsplash](https://unsplash.com) (via Lorem Picsum), free to use under the Unsplash License. Replace them with your own in `public/covers/`.

## License

[MIT](./LICENSE).
