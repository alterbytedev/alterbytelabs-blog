import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";

export const BLOG_PATH = "src/content/posts";

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(config.site.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      // Any topic, such as "cloud" or "web development". Covers: src/topics.ts.
      category: z
        .string()
        .max(16)
        .regex(
          /^[a-z0-9]+( [a-z0-9]+)*$/,
          "Use lowercase letters, digits and single spaces"
        ),
      tags: z.array(z.string()).default([]),
      // One or two words drawn in dots on the generated cover.
      coverText: z
        .string()
        .max(12)
        .regex(/^[A-Za-z0-9 -]+$/, "Use only letters, digits, spaces, hyphens"),
      // Your own cover image, used instead of the generated one.
      hero: image().optional(),
      heroAlt: z.string().default(""),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      hideToc: z.boolean().optional(),
      // An empty value means "not set", so the site timezone applies.
      timezone: z
        .string()
        .optional()
        .transform(tz => tz || undefined),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
  }),
});

export const collections = { posts, pages };
