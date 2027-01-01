# AlterByte Labs

A static blog about networking, security and software, built with
[Astro](https://astro.build/) and the
[AstroPaper](https://github.com/satnaing/astro-paper) theme (MIT, see
[LICENSE](LICENSE)). No database, analytics or trackers.

## Run locally

You need Node.js 22.23.4 or newer and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # type check, build into dist/, index the search
pnpm preview  # serve the built site
```

Search only works after `pnpm build`.

## Add a post

Writing with an AI agent? [AGENTS.md](AGENTS.md) holds the style rules, so a prompt
such as "Write a post about checking MTU problems over a VPN" is enough.

Create `src/content/posts/my-post.md` (use `.mdx` to use the components). The
file name becomes the address: `/posts/my-post`.

```yaml
---
title: "My post"
description: "One or two sentences, shown under the title."
pubDatetime: 2026-12-25T09:00:00Z
category: networking # any topic, lowercase, 16 characters at most
coverText: "VLANS" # one or two words for the cover, 12 characters at most
tags: [vlan]
# Optional:
hero: ./_assets/my-hero.svg # your own cover instead of the drawn one
heroAlt: "What the image shows."
draft: false
---
```

Without a `hero`, the cover is drawn at build time from `src/topics.ts`: colour and
pattern follow the category, and `coverText` (letters, digits, spaces and
hyphens) appears in dots.

A post dated in the future is not published until a build on or after that day.

### AI index

`/llms.txt` lists every post with its description, date, tags and a link to a plain
Markdown version. The build updates it, so there is nothing to do for a new post. Give
an AI tool that address and it can find the right post without searching.

### Components (MDX)

```mdx
import PullQuote from "@/components/mdx/PullQuote.astro";
import Figure from "@/components/mdx/Figure.astro";
import diagram from "./_assets/diagram.svg";

<PullQuote cite="Who said it">A sentence worth repeating.</PullQuote>

<PullQuote size="medium">A quote that stays inside the column.</PullQuote>

<Figure src={diagram} alt="Describe the image." caption="Figure 1. Caption." />
```

Tables and fenced code blocks are plain Markdown. Code blocks get a copy button,
and ` ```bash file="name.sh" ` adds a file name.

## Change the site

| What                           | Where                                  |
| ------------------------------ | -------------------------------------- |
| Site name, description, author | `astro-paper.config.ts`                |
| Share links, social links      | `astro-paper.config.ts`                |
| Cover colours and patterns     | `src/topics.ts`                        |
| Logo, favicon                  | `src/assets/icons/Logo.svg`, `public/` |
| Colours                        | `src/styles/theme.css`                 |
| Column width                   | `src/styles/global.css`                |
| Fonts                          | `astro.config.ts`                      |
| About page                     | `src/content/pages/about.md`           |

## Checks and CI/CD

Run `pnpm check` (lint, formatting, type check and build) before you push.
One workflow, `.github/workflows/deploy.yml`, runs `pnpm check` on every push to
`main` and publishes the result. A type or build error fails the run, and the live
site stays as it was.

## Deploy

The site runs on GitHub Pages at https://blog.alterbytelabs.com. A push to `main`
goes live; other branches are not published. No environment variable is needed.
To change the address, edit `url` in `astro-paper.config.ts` and `public/CNAME`.

One-time setup: in the repository, open Settings, Pages, and set Source to
GitHub Actions. Point the DNS record `blog` (CNAME) to `alterbytedev.github.io`,
then turn on Enforce HTTPS.

A new post does not rebuild the old ones: Astro reuses unchanged post pages and share
images from the build cache. A change to the design, the configuration or a
dependency rebuilds everything. `pnpm astro build --force` ignores the cache.

Fonts are downloaded from Google Fonts while building and then served by your
site, so the build needs network access.
