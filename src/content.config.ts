import { file, glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const image = z.object({ src: z.string().startsWith('/images/'), alt: z.string().min(3) });
const link = z.object({ label: z.string(), href: z.string() });

/** One village at one conference. Plan 3's village badges point at these ids (the file name). */
const villages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/villages' }),
  schema: z.object({
    title: z.string(),
    conference: z.string(),
    year: z.number().int(),
    /** Conference dates. A workshop may occupy only part of the programme. */
    start: z.coerce.date().optional(),
    end: z.coerce.date().optional(),
    city: z.string().optional(),
    venue: z.string().optional(),
    headline: z.string(),
    summary: z.string(),
    artwork: z.enum(['photo', 'portrait', 'stickers']).default('photo'),
    badge: image.optional(),
    activities: z.array(z.object({ name: z.string(), when: z.string().optional(), text: z.string() })),
    gallery: z.array(image).default([]),
    galleryCredit: z.string().optional(),
    /** The crew that year, by name. */
    crew: z.array(z.string()).default([]),
    crewLabel: z.string().default('Village crew'),
    links: z.array(link).default([]),
    sources: z.array(z.object({ label: z.string(), href: z.url({ protocol: /^https$/ }) })).min(1),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    /** Write-ups by members carry their author; HW101's own updates don't. */
    author: z.string().optional(),
    cover: image.optional(),
    writeUp: z.boolean().default(false),
  }),
});

const talks = defineCollection({
  loader: file('./src/content/talks.yaml'),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    where: z.string().optional(),
    date: z.coerce.date(),
    speakers: z.array(z.string()).min(1),
    link: z.string().url().optional(),
    slides: z.string().url().optional(),
    video: z.string().url().optional(),
    /** The drawing on its card. */
    art: z.enum(['radar', 'cloud', 'waves']).default('waves'),
  }),
});

const crew = defineCollection({
  loader: file('./src/content/crew.yaml'),
  schema: z.object({
    order: z.number().int(),
    name: z.string(),
    photo: z.string().startsWith('/images/crew/').optional(),
    bio: z.string(),
    links: z.array(link).default([]),
  }),
});

export const collections = { villages, news, talks, crew };
