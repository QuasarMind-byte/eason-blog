import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { categoryNames, normalizeCategory } from "./data/post-options";
import { defaultLanguage, languages } from "./i18n";

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    date: z.coerce.date(),
    // Optional: set when you revise a post so search engines see the update.
    updated: z.coerce.date().optional(),
    lang: z.enum(languages).default(defaultLanguage),
    category: z.preprocess(
      (value) => (typeof value === "string" ? normalizeCategory(value) : value),
      z.enum(categoryNames),
    ),
    tags: z.array(z.string().trim().min(1)),
    featured: z.boolean().default(false),
    // Set to true to place this post in the home carousel (max 5, newest first).
    carousel: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});
// One announcement per language: src/content/announcements/<lang>.md.
// The body is Markdown; set active: false to hide the card without deleting it.
const announcements = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/announcements" }),
  schema: z.object({
    title: z.string().trim().min(1).optional(),
    active: z.boolean().default(true),
  }),
});

export const collections = { posts, announcements };
