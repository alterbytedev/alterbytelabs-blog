import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { getPostSlug } from "@/utils/getPostPaths";
import { getPostMarkdown } from "@/utils/postMarkdown";
import { postFilter } from "@/utils/postFilter";

export const getStaticPaths = (async () => {
  const posts = await getCollection("posts", postFilter);
  return posts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath).slice(1) },
    props: { post },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(getPostMarkdown(props.post), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
