import type { CollectionEntry } from "astro:content";
import config from "@/config";

/**
 * Tells Astro when a page can be reused from the previous build. List every post
 * the page shows. Astro itself tracks code, components, images and dependencies;
 * this adds what it cannot see: the site address, the year in the footer and
 * values from the environment.
 */
export const getBuildKey = (...posts: CollectionEntry<"posts">[]) =>
  [
    config.site.url,
    config.site.googleVerification,
    new Date().getFullYear(),
    ...posts.map(({ id, digest }) => `${id}:${digest}`),
  ].join("|");
