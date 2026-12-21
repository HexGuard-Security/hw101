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

## January 2027 magazine

The main navigation and footer link to the magazine home at `/silicon-breach`. The magazine home, navigation links, home page promotion, cover and issue preview at `/magazine/2027-01` are off by default. To see them locally or test both builds, run these commands in this repository.

```sh
pnpm test
HW101_JANUARY_2027_ENABLED=true pnpm test
HW101_JANUARY_2027_ENABLED=true pnpm exec astro dev
```

Keep the magazine home address stable. Add each new edition to the front of `issues` in `src/data/magazine.ts` once its issue page, cover and access terms are ready. Earlier editions move into the archive on the same page.

Astro alone shows the guest view. On HW101, registration and sign-in return to the issue. A signed-in visitor who has yet to join chooses a handle first. Members see the PDF and reader kit links without a payment step.

Only the cover belongs here. Keep both complete files outside the site and its public repository. Before enabling the switch in the HWDOJO build, approve the release and check both member downloads on that server. Check guest and account-only requests too. To withdraw the promotion, rebuild without the switch. Disable file delivery separately on the server.

## How it goes live

hw101.me is served by the HWDOJO server, which pins this repository as the submodule `apps/hw101` in [HexGuard-Security/hwdojo](https://github.com/HexGuard-Security/hwdojo) (ADR 0009 there). That server also provides what isn't static: the invite form's `/api/invite`, the redirects from the old site's URLs, and the 404 and 500 pages.

When something is merged to `main` here, the Deploy workflow opens a pull request in hwdojo that moves the pin to the new commit. When that pull request is merged, hw101.me is deployed.

## The old site

Until December 2026, hw101.me was a Jekyll site at `seedon198/seedon198.github.io`. Its history is kept here on the branches `legacy-site` (its `master`) and `legacy-version_rituraj`.
