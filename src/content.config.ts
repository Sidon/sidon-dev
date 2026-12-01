/**
 * Content Collections. Cada coleção guarda um arquivo por idioma em
 * `src/content/<coleção>/<idioma>/<slug>.md`; o adaptador
 * `AstroContentRepository` tira o idioma e o slug do caminho.
 *
 * Datas ficam entre aspas no frontmatter: sem aspas, o YAML transforma
 * `2016` em número e `2015-01-21` em Date.
 */
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { isPostDate } from './core/domain/blog';
import { isPartialDate } from './core/domain/dates';

const partialDate = z.string().refine(isPartialDate, 'use AAAA, AAAA-MM ou AAAA-MM-DD');
const md = (base: string) => glob({ base: `./src/content/${base}`, pattern: '*/*.md' });

const profile = defineCollection({
  loader: glob({ base: './src/content/profile', pattern: '*.md' }),
  schema: z.object({
    name: z.string(),
    headline: z.string(),
    location: z.string(),
    topSkills: z.array(z.string()).min(1),
    skills: z.array(z.string()),
    languages: z.array(z.object({ name: z.string(), level: z.string() })),
  }),
});

const experience = defineCollection({
  loader: md('experience'),
  schema: z.object({
    role: z.string(),
    company: z.string(),
    employer: z.string().optional(),
    employment: z.string(),
    start: partialDate,
    end: partialDate.optional(),
    location: z.string(),
    skills: z.array(z.string()).default([]),
  }),
});

const projects = defineCollection({
  loader: md('projects'),
  schema: z.object({
    title: z.string(),
    experience: z.string(),
    stack: z.array(z.string()).default([]),
    order: z.number().int(),
  }),
});

const education = defineCollection({
  loader: md('education'),
  schema: z.object({
    institution: z.string(),
    degree: z.string(),
    field: z.string().optional(),
    start: partialDate,
    end: partialDate.optional(),
  }),
});

const publications = defineCollection({
  loader: md('publications'),
  schema: z.object({
    title: z.string(),
    originalTitle: z.string().optional(),
    venue: z.string(),
    date: partialDate,
  }),
});

const postDate = z.string().refine(isPostDate, 'use AAAA-MM-DD');

/** Posts: `src/content/blog/<idioma>/<slug>.md(x)`. A tradução usa o mesmo slug. */
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '*/*.{md,mdx}' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        description: z.string(),
        pubDate: postDate,
        updatedDate: postDate.optional(),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        /** Imagem ao lado do título e na listagem; o arquivo fica em src/assets/blog/. */
        cover: image().optional(),
        coverAlt: z.string().optional(),
      })
      .refine((d) => !d.cover || d.coverAlt, {
        message: 'cover precisa de coverAlt (texto alternativo)',
        path: ['coverAlt'],
      }),
});

const certifications = defineCollection({
  loader: file('./src/content/certifications.yaml'),
  schema: z.object({ name: z.string(), issuer: z.string(), issued: partialDate }),
});

export const collections = {
  profile,
  experience,
  projects,
  education,
  publications,
  certifications,
  blog,
};
