# Agent guide

A static blog in English about networking, security and automation (Astro +
AstroPaper). `README.md` covers setup, configuration and deployment; this file
covers how to write a post and change the site without breaking the style.

## Write a new post

1. Agree on one problem or question the post answers. Use facts from the author;
   ask when something is missing. Never invent results, numbers or experience.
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
category: security # networking, security or automation
coverText: "EXPIRY"
tags: [tls, python]
---
```

Do not set `sample: true`: it marks placeholder posts. Use `draft: true` until
the author approves. A post with a future date stays hidden until a build on or
after that day.

### Cover

`src/components/Cover.astro` draws the cover at build time, so do not create or
generate an image. You choose two things:

- `category` sets the colour and pattern: networking is a blue mesh, security is
  black with nested hexagons, automation is amber with waves.
- `coverText` is written in dots. Use one or two words, 12 characters at most,
  only A-Z, 0-9, spaces and hyphens. Four to nine characters look best.

Pick the concrete thing the post is about, not the category or a generic word:
`EXPIRY`, `SSH KEYS`, `OPEN PORT`, `TIMERS`; not `SECURITY`, `GUIDE`, `TIPS`.
Do not reuse the text of another post (`grep -rh coverText src/content/posts`).

Set `hero` and `heroAlt` only when the author supplies an image.

### Text

- Title: a clear promise or question in sentence case, about 60 characters.
- Description: one or two sentences; it shows on cards and in search results.
- Open with the problem in two or three sentences. No "In this article".
- Use `##` headings, short paragraphs and plain words. First person is fine.
- Length follows the topic; 400 to 900 words suits most posts.
- End with a check the reader can run or a clear next step.

### Building blocks

- Code: fenced block with a language and, for files, a name:
  ` ```bash file="backup.sh" `. Run code before publishing it; if you could not,
  tell the author.
- Table: plain Markdown, for comparisons and rules.
- `<PullQuote>`: at most one per post, for one short sentence. The default size is
  for about ten words; use `size="medium"` for longer ones. `cite` is optional.
- `<Figure>`: a diagram in `src/content/posts/_assets/`, with useful `alt` text
  and a caption. Draw SVGs flat, in black, white, `#f1f2f4` and `#2478e0`.

`sample-segmenting-a-small-network.mdx` uses all of them.

### Privacy

Posts are public and the author works with customers. Never include customer or
company names, real host names, public IP addresses, serial or ticket numbers,
credentials or pasted device output that contains them. Use `example.com` and
the documentation ranges `192.0.2.0/24`, `198.51.100.0/24` and `203.0.113.0/24`.

## Change the site

- Colours live in `src/styles/theme.css`, shared text styles in
  `src/styles/global.css`, article styles in `src/styles/typography.css`. Reuse
  those before adding new ones.
- Lists use `Card.astro` and `PostList.astro`; do not build another.
- A new topic needs an entry in `TOPICS` (`src/content.config.ts`) and a colour
  and pattern in `Cover.astro`.
- Do not add analytics, trackers, secrets or third-party requests, and do not copy
  other sites' logos, artwork, fonts or text.
- Update `README.md` and this file in the same change when they no longer match.

## Commands and Git

- `pnpm check` runs lint, formatting, type check and build. It must pass.
  `pnpm format` fixes formatting.
- Run the dev server in the background: `pnpm astro dev --background`, then
  `pnpm astro dev status`, `logs` or `stop`.
- Work on a branch with small commits. Merge, push or deploy only when the author
  asks. There are no GitHub Actions, by choice.
