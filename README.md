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

## Village archive

Each Markdown file in `src/content/villages` creates a public page and a village entry in the community badge list. Keep the file name stable. Use the timeline in `src/pages/villages/index.astro` for conference history, other workshops and online milestones. In particular, 2019 provides conference context and there were no Seasides village editions in 2021 or 2024.

Use conference dates for the archive and note individual sessions in the programme. Include source links in the frontmatter. Each gallery image needs an alt description and a local WebP file. The first photograph doubles as the cover. The gallery links work directly when scripts are off.

The archive combines material from this repository’s history with credited external sources.

| Year | Archive source |
| --- | --- |
| 2020 | [OWASP Seasides film](https://github.com/HexGuard-Security/hw101/blob/84cb8b8/village/seasides/media/2020-highlights.mp4) at 22.5, 25.5, 29.5 and 30.5 seconds |
| 2022 | [Six original photographs](https://github.com/HexGuard-Security/hw101/tree/c5d7918/village/seasides/media) in numerical order show the walkway, workshop, flight, classroom, garden and soldering bench. The [old highlights page](https://github.com/HexGuard-Security/hw101/blob/84cb8b8/village/seasides/index.html) identifies the year. |
| 2023 | [Seasides film](https://github.com/HexGuard-Security/hw101/blob/84cb8b8/village/seasides/media/seasides2023.mp4) at 209, 213.79, 251, 357.4 and 360.5 seconds |
| 2025 | [Badge Quest poster](https://github.com/HexGuard-Security/hw101/blob/f98f19b/static/media/img/news.jpeg) and the existing HW101 sticker collection |
| 2026 | Four product photos from [Rahul Thareja’s Tindie listing](https://www.tindie.com/products/c1ph3r_fsocitey/seasides-goa-2026-roulette-badge-badgelife/). The [badge repository](https://github.com/c1ph3r-fsocitey/Seasides-Roulette-2026-Badge) documents the design and assembly count. |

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
