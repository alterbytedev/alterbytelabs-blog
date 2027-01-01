# Agent guide

A static blog in English about networking, security and software (Astro +
AstroPaper). `README.md` covers setup, configuration and deployment; this file
covers how to write a post and change the site without breaking the style.

## Write a new post

The author sends the problem, what happened and the solution, often as rough notes
in Indonesian. Turn that into a finished English post: you choose the angle,
structure, title, category, tags and cover text without asking.

1. Ask only for facts that the post cannot work without. Never invent results,
   numbers, causes or experience.
2. Create `src/content/posts/<short-slug>.md`, or `.mdx` if it needs
   `PullQuote` or `Figure`. The file name becomes the address.
3. Fill in the frontmatter below and write the body.
4. Run `pnpm check`, then look at the post and the home page at 390px and 1440px,
   light and dark (`pnpm preview`).

```yaml
---
title: "Catch an expiring TLS certificate before your users do"
description: "Read a certificate's expiry date with Python and fail loudly when it is close."
pubDatetime: 2026-12-25T09:00:00Z
category: security
coverText: "EXPIRY"
tags: [tls, python]
---
```

Use `draft: true` until
the author approves; `SHOW_DRAFTS=true pnpm build` includes drafts in a private
preview, never in a deployment. A post with a future date stays hidden until a build on or
after that day.

### Cover

`src/components/Cover.astro` draws the cover at build time, so do not create or
generate an image. You choose two things:

- `category` sets the colour and pattern (see Category).
- `coverText` is written in dots. Use one or two words, 12 characters at most,
  only A-Z, 0-9, spaces and hyphens. Four to nine characters look best.

Pick the concrete thing the post is about, not the category or a generic word:
`EXPIRY`, `SSH KEYS`, `OPEN PORT`, `TIMERS`; not `SECURITY`, `GUIDE`, `TIPS`.
Do not reuse the text of another post (`grep -rh coverText src/content/posts`).

Set `hero` and `heroAlt` only when the author supplies an image.

### Category

Use the topic an engineer would look for, one or two lowercase words, 16 characters at
most: `networking`, `cloud`, `web development`, `linux`, `databases`. Any name works
and nothing has to be added in the code. Reuse a name that exists
(`grep -rh ^category src/content/posts`) before you make a new one; tags cover the
details.

`src/topics.ts` holds the covers of common categories. Any other name gets a colour and
drawing made from the name. When a category has several posts, you can give it its own
entry there. Be creative, but keep the look that makes this blog recognisable:

- One flat, strong background colour, clearly different from the others, with
  `#fff` or `#000` ink, whichever reads better (contrast of at least 4:1). No gradients,
  shadows, icons or pictures.
- One geometric line drawing that says something about the topic (a mesh for
  networks, layers for security, repeating waves for automation). A new idea, not
  a variation of an existing one. Thin lines, with dots on the points that matter.
- `Cover.astro` adds the grid, line weight and dot letters. Leave those alone.
- The drawing stays within `reach`, works at 2:1, and leaves
  the letters easy to read. Check a post page and the home page, light and dark.

### Date

`pubDatetime` is when the work happened, if the author said so. If not, pick a weekday
between 2020 and today, and tell the author which one. It must make sense: later than
the release of every product, version and document the post mentions, and not the date
of another post.

### Voice

The author is an Indonesian engineer who writes in English. The post should sound
like that: clear, direct, a bit informal, easy for readers whose first language
is not English either.

- Use common words and short sentences, one idea each, mostly under 20 words.
  Correct grammar, but no idioms, wordplay, metaphors or literary phrases.
  Technical terms are fine.
- Tell it in the first person and in order: what happened, what I checked, what
  the cause was, how I fixed it. Include a wrong guess if the author mentions one.
- Prefer the concrete detail from the author's notes to a general statement.
- Avoid what makes text sound generated: "delve", "leverage", "seamless",
  "robust", "crucial", "in today's world", "it's not just X, it's Y", groups of
  three for effect, dashes in the middle of sentences, and a closing summary that
  repeats the post.
- Do not add spelling or grammar mistakes to seem human.

Too much: "What initially appeared to be a trivial latency anomaly ultimately
revealed a far more nuanced interplay between encapsulation and fragmentation."

Right: "At first I thought it was a latency problem. It was the MTU. The VPN header
made the packets too big, and the firewall dropped them."

### Length

- As short as the message allows. A simple fix is often 200 to 400 words.
- Go longer only when the reader needs it to follow or repeat the steps safely.
- Paragraphs of one to three sentences. Use a list, table, command or diagram when
  it is quicker to read than text.
- Before finishing, delete every sentence that the reader would not miss.

### Structure

- Title: what the post solves, in sentence case, about 60 characters.
- Description: one short sentence or two; it shows on cards and in search results.
- Start with the problem in one to three sentences. No "In this article".
- Use `##` headings that say what the section does.
- End when the fix is shown and checked, or with one next step.

### Building blocks

- Code: fenced block with a language and, for files, a name:
  ` ```bash file="backup.sh" `. Run code before publishing it; if you could not,
  tell the author.
- Table: plain Markdown, for comparisons and rules.
- `<PullQuote>`: at most one per post, for one short sentence. The default size is
  for about ten words; use `size="medium"` for longer ones. `cite` is optional.
- `<Figure>`: a diagram in `src/content/posts/_assets/`, with useful `alt` text
  and a caption. Draw SVGs flat, in black, white, `#f1f2f4` and `#2478e0`.

See `velocloud-hub-gateway-or-direct.mdx` for a post with a diagram.

### Privacy

Posts are public and the author works with customers. Never include customer or
company names, real host names, public IP addresses, serial or ticket numbers,
credentials or pasted device output that contains them. Use `example.com` and
the documentation ranges `192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24`.

## Change the site

- Fonts are set in `astro.config.ts`: Inter Tight for text, Cascadia Code for
  labels and code. Sizes and spacing follow measured values, so change them on
  purpose, not by eye. The breakpoints are 768px and 1025px (`md`, `lg`).
- Colours live in `src/styles/theme.css`, shared text styles in
  `src/styles/global.css`, article styles in `src/styles/typography.css`. Reuse
  those before adding new ones.
- Lists use `Card.astro` and `PostList.astro`; do not build another.
- Post pages are reused from the previous build when nothing they show has changed
  (`src/utils/getBuildKey.ts`). If a post page starts to show other posts or data,
  add them to its `cacheKey`, or readers see an old page.
- `/llms.txt` lists every post for AI tools and `/posts/<slug>.md` is the plain
  version. Both are made by the build. A new MDX component also needs a plain
  version in `src/utils/postMarkdown.ts`.
- The logo is `src/assets/icons/Logo.svg`: the AlterByte A mark, from the official
  logo pack. `public/favicon.*` and `apple-touch-icon.png` come from the same pack
  (white on black). Take new versions from the pack, do not redraw them.
- Do not add analytics, trackers, secrets or third-party requests, and do not copy
  other sites' logos, artwork, fonts or text.
- Update `README.md` and this file in the same change when they no longer match.

## Commands and Git

- `pnpm check` runs lint, formatting, type check and build. It must pass.
  `pnpm format` fixes formatting.
- Run the dev server in the background: `pnpm astro dev --background`, then
  `pnpm astro dev status`, `logs` or `stop`.
- Work on a branch with small commits. Merge, push or deploy only when the author
  asks. The only GitHub Action is `.github/workflows/deploy.yml`, which publishes to
  GitHub Pages. Do not add others without the author asking.
