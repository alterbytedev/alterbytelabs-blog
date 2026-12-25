import type { CollectionEntry } from "astro:content";

/**
 * Picks posts to suggest after an article: same category first, then shared
 * tags, then newest. `sortedPosts` must already be filtered and newest first.
 */
export function getRelatedPosts(
  post: CollectionEntry<"posts">,
  sortedPosts: CollectionEntry<"posts">[],
  limit = 2
) {
  const score = ({ data }: CollectionEntry<"posts">) =>
    (data.category === post.data.category ? 10 : 0) +
    data.tags.filter(tag => post.data.tags.includes(tag)).length;

  return sortedPosts
    .filter(other => other.id !== post.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}
