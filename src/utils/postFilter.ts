import type { CollectionEntry } from "astro:content";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import config from "@/config";
import { resolveTimezone } from "./resolveTimezone";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Whether a post is a draft that must stay out of this build. `SHOW_DRAFTS=true`
 * includes drafts, for a private preview only.
 */
export function isHiddenDraft({ data }: CollectionEntry<"posts">) {
  return Boolean(data.draft) && process.env.SHOW_DRAFTS !== "true";
}

/**
 * Determines whether a post is eligible to be listed/rendered.
 *
 * - Excludes drafts, unless `SHOW_DRAFTS=true`
 * - In production, excludes posts whose `pubDatetime` falls on a later calendar
 *   day than the build date, both read in the site (or per-post) timezone
 * - In dev, always shows non-draft posts to make authoring easier
 *
 * Publishing is day-granular by design: a post becomes visible on its
 * `pubDatetime` day, not at a time of day. `Datetime.astro` uses the same
 * timezone, so the byline shows that day unless a later `modDatetime` is set.
 */
export function postFilter(post: CollectionEntry<"posts">) {
  const { data } = post;
  if (isHiddenDraft(post)) return false;
  if (import.meta.env.DEV) return true;

  const tz = resolveTimezone(data.timezone ?? config.site.timezone);
  const publishDay = dayjs(data.pubDatetime).tz(tz).startOf("day");
  const buildDay = dayjs().tz(tz).startOf("day");

  return !publishDay.isAfter(buildDay);
}
