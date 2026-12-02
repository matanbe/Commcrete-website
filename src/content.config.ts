import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * CMS collections that existed in Webflow.
 * Schemas only — entries are placeholders. To move to Storyblok later,
 * replace each `glob` loader with a Storyblok loader; the pages stay the same.
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string().optional(),
    date: z.coerce.date(),
    cover: z.string().optional(),
    author: z.string().optional(),
    authorRole: z.string().optional(),
    authorPhoto: z.string().optional(),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(['News', 'Media']).default('News'),
    source: z.string().optional(),
    author: z.string().optional(),
    externalUrl: z.string().url().optional(),
    cover: z.string().optional(),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    category: z.string().optional(),
    order: z.number().default(0),
  }),
});

export const collections = { blog, news, faq };
