# My Tech Notes

A static blog about networking, security and automation, built with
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
category: networking # networking, security or automation
coverText: "VLANS" # one or two words for the cover, 12 characters at most
tags: [vlan]
# Optional:
hero: ./_assets/my-hero.svg # your own cover instead of the drawn one
heroAlt: "What the image shows."
draft: false
---
```

Without a `hero`, the cover is drawn at build time by `Cover.astro`: colour and
pattern follow the category, and `coverText` (letters, digits, spaces and
hyphens) appears in dots.

A post dated in the future is not published until a build on or after that day.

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

### Sample posts

The posts named `sample-*` are placeholders, marked on the page by
`sample: true`. Delete them, and their files in `_assets/`, when you add your own.

## Change the site

| What                           | Where                        |
| ------------------------------ | ---------------------------- |
| Site name, description, author | `astro-paper.config.ts`      |
| Share links, social links      | `astro-paper.config.ts`      |
| Topics                         | `src/content.config.ts`      |
| Cover colours and patterns     | `src/components/Cover.astro` |
| Colours                        | `src/styles/theme.css`       |
| Column width                   | `src/styles/global.css`      |
| Fonts                          | `astro.config.ts`            |
| About page                     | `src/content/pages/about.md` |

## Checks and CI/CD

Run `pnpm check` (lint, formatting, type check and build) before you push.
There are no CI workflows in this repository. Once the Git repository is
connected to Vercel, every push is built there: the production branch goes live,
other branches get a preview. A type or build error fails the deployment.

## Deploy on Vercel

1. Push this repository to a Git provider.
2. In Vercel, choose **Add New → Project** and import it.
3. Keep the detected Astro settings and deploy.

No configuration file or environment variable is needed. The site address is
read from Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (keep "Automatically expose
System Environment Variables" on). On another host, set `site.url` in
`astro-paper.config.ts`.

Fonts are downloaded from Google Fonts while building and then served by your
site, so the build needs network access.
