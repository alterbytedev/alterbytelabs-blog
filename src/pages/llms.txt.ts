import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { TOPICS } from "@/topics";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostAddress, getPostDate } from "@/utils/postMarkdown";
import config from "@/config";

/** The index for AI tools, rebuilt on every build. Format: https://llmstxt.org */
export const GET: APIRoute = async () => {
  const posts = getSortedPosts(await getCollection("posts"));

  const sections = TOPICS.map(topic => {
    const lines = posts
      .filter(({ data }) => data.category === topic)
      .map(post => {
        const { title, description, tags } = post.data;
        return `- [${title}](${getPostAddress(post, ".md")}): ${description} (${getPostDate(post)}; ${tags.join(", ")})`;
      });
    return lines.length > 0 ? `## ${topic}\n\n${lines.join("\n")}\n` : "";
  }).filter(Boolean);

  return new Response(`# ${config.site.title}

> ${config.site.description} Written by ${config.site.author}.

This is the index of all ${posts.length} posts, newest first in each topic. Each link opens
the full post as plain Markdown. Pick the posts that match the question and read
only those. Remove ".md" from a link to get the page to cite.

${sections.join("\n")}`);
};
