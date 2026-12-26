import type { CollectionEntry } from "astro:content";
import { getPostUrl } from "./getPostPaths";
import config from "@/config";

type Post = CollectionEntry<"posts">;

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? "";

/** Turns the MDX components into plain Markdown. Code blocks stay untouched. */
function mdxToMarkdown(body: string): string {
  return body
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, index) =>
      index % 2 === 1
        ? part
        : part
            .replace(/^import .*;?\n/gm, "")
            .replace(
              /<Figure\b[\s\S]*?\/>/g,
              tag =>
                `> ${attribute(tag, "caption")}\n> Diagram: ${attribute(tag, "alt")}`
            )
            .replace(
              /<PullQuote\b[^>]*>([\s\S]*?)<\/PullQuote>/g,
              (_, quote: string) => `> ${quote.trim().replace(/\s+/g, " ")}`
            )
    )
    .join("")
    .trim();
}

export const getPostDate = ({ data }: Post) =>
  (data.modDatetime ?? data.pubDatetime).toISOString().slice(0, 10);

/** Full address of the page, or of its Markdown version. */
export const getPostAddress = (post: Post, extension = "") =>
  new URL(
    getPostUrl(post.id, post.filePath).replace(/\/$/, "") + extension,
    config.site.url
  ).href;

/** The whole post as one Markdown file, for AI tools. */
export function getPostMarkdown(post: Post): string {
  const { title, description, author, category, tags } = post.data;
  const body = post.body ?? "";

  return `# ${title}

> ${description}

- Author: ${author}
- Date: ${getPostDate(post)}
- Topic: ${[category, ...tags].join(", ")}
- Page: ${getPostAddress(post)}

${post.filePath?.endsWith(".mdx") ? mdxToMarkdown(body) : body.trim()}
`;
}
