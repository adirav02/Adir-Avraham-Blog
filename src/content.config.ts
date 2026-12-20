// Import utilities from `astro:content`
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
// Define a `type` and `schema` for each collection
const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      pubDate: z.coerce.date(),
      description: z.string(),
      author: z.string(),
      cover: image(),
      coverAlt: z.string(),
      tags: z.array(z.string()),
      relatedPosts: z.array(reference("posts")),
    }),
});

const tools = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/tools" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      cover: image(),
      coverAlt: z.string(),
      tags: z.array(z.string()),
      relatedPosts: z.array(reference("posts")),
    }),
});
// Export a single `collections` object to register your collection(s)
export const collections = {
  posts: posts,
  tools: tools,
};
