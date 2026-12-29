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
    externalUrl: z.string().optional(), // full URL or a local /media path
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

// Open positions (Webflow "Careers"). Body = the job description in markdown.
const careers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/careers' }),
  schema: z.object({
    title: z.string(),
    department: z.string(),
    type: z.string().default('Full Time'),
    location: z.string(),
    order: z.number().default(0),
    applyEmail: z.string().default('info@commcrete.com'),
  }),
});

// Legal pages (privacy, terms, accessibility). Each `## ` heading becomes a numbered section in the side menu.
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(0),
    updated: z.string().optional(), // as written on commcrete.com (DD/MM/YYYY)
    description: z.string().optional(),
  }),
});

export const collections = { blog, news, faq, careers, legal };
