# HW101

The source of [hw101.me](https://hw101.me), the site of HW101, the hardware hacking community and its conference villages.

It's a static [Astro](https://astro.build) site. The pages are in `src/pages`, villages, talks, news and crew are content collections in `src/content`, and images and files are in `public/`.

## Working on it

You need Node 26 and pnpm (`corepack enable`).

```sh
pnpm install
pnpm exec astro dev      # http://localhost:4321
pnpm check               # types
pnpm test                # builds the site, then checks every page
```

Open a pull request against `main`. CI runs the same checks.

## How it goes live

hw101.me is served by the HWDOJO server, which pins this repository as the submodule `apps/hw101` in [HexGuard-Security/hwdojo](https://github.com/HexGuard-Security/hwdojo) (ADR 0009 there). That server also provides what isn't static: the invite form's `/api/invite`, the redirects from the old site's URLs, and the 404 and 500 pages.

When something is merged to `main` here, the Deploy workflow opens a pull request in hwdojo that moves the pin to the new commit. When that pull request is merged, hw101.me is deployed.

## The old site

Until December 2026, hw101.me was a Jekyll site at `seedon198/seedon198.github.io`. Its history is kept here on the branches `legacy-site` (its `master`) and `legacy-version_rituraj`.
