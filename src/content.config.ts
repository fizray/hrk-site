import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const safeHref = z
  .string()
  .min(1)
  .refine((val) => /^(https?:\/\/|mailto:|\/(?!\/))/.test(val), {
    message: 'href must start with http://, https://, mailto:, or a single /',
  });

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './src/content' }),
  schema: z.object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    name: z.string().min(1),
    avatar: z.string().min(1),
    subtitle: z.string().min(1),
    email: z.email(),
    works: z.array(
      z.object({
        name: z.string().min(1),
        url: z.url({ protocol: /^https?$/ }).nullish(),
        meta: z.string().min(1),
        summary: z.string().min(1),
        bullets: z.array(z.string().min(1)).default([]),
      }),
    ),
    now: z.array(z.string().min(1)),
    links: z.array(
      z.object({
        label: z.string().min(1),
        href: safeHref,
      }),
    ),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    lang: z.enum(['EN', 'ID']),
    summary: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { home, writing };
