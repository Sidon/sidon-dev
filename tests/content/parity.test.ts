/**
 * Confere o conteúdo real em src/content sem subir o Astro: os dois idiomas
 * têm as mesmas entradas, e os campos que não se traduzem são iguais.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { LOCALES } from '../../src/core/domain/locale';

const ROOT = fileURLToPath(new URL('../../src/content', import.meta.url));
const COLLECTIONS = ['experience', 'projects', 'education', 'publications'];

function slugs(collection: string, locale: string): string[] {
  return readdirSync(join(ROOT, collection, locale))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort();
}

/** Lê um campo simples do frontmatter (uma linha `chave: valor`). */
function field(collection: string, locale: string, slug: string, key: string): string | undefined {
  const text = readFileSync(join(ROOT, collection, locale, `${slug}.md`), 'utf8');
  const frontmatter = text.split('---')[1] ?? '';
  return new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(frontmatter)?.[1].trim();
}

describe.each(COLLECTIONS)('%s', (collection) => {
  const [first, ...others] = LOCALES;

  it('as mesmas entradas em todos os idiomas', () => {
    for (const locale of others) {
      expect(slugs(collection, locale)).toEqual(slugs(collection, first));
    }
  });

  it.each(['start', 'end', 'date', 'experience', 'order'])(
    'o campo "%s" é igual nos idiomas',
    (key) => {
      for (const slug of slugs(collection, first)) {
        const expected = field(collection, first, slug, key);
        for (const locale of others) {
          expect(field(collection, locale, slug, key), `${collection}/${locale}/${slug}`).toBe(
            expected,
          );
        }
      }
    },
  );
});

describe('projects', () => {
  it('todo projeto aponta para uma experiência que existe', () => {
    const experiences = new Set(slugs('experience', 'pt'));
    for (const slug of slugs('projects', 'pt')) {
      expect(experiences, `projeto ${slug}`).toContain(field('projects', 'pt', slug, 'experience'));
    }
  });
});

describe('profile', () => {
  it('um perfil por idioma', () => {
    const files = readdirSync(join(ROOT, 'profile')).sort();
    expect(files).toEqual(LOCALES.map((l) => `${l}.md`).sort());
  });
});

describe('blog', () => {
  const posts = (locale: string) =>
    readdirSync(join(ROOT, 'blog', locale))
      .filter((f) => /\.mdx?$/.test(f))
      .map((f) => ({ slug: f.replace(/\.mdx?$/, ''), file: f }));

  it('um post traduzido tem o mesmo pubDate, draft e cover nos idiomas', () => {
    const [first, ...others] = LOCALES;
    const read = (locale: string, file: string, key: string) => {
      const text = readFileSync(join(ROOT, 'blog', locale, file), 'utf8');
      return new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text.split('---')[1] ?? '')?.[1].trim();
    };
    for (const { slug, file } of posts(first)) {
      for (const locale of others) {
        const translation = posts(locale).find((p) => p.slug === slug);
        if (!translation) continue;
        for (const key of ['pubDate', 'draft', 'cover']) {
          expect(read(locale, translation.file, key), `blog/${locale}/${slug} ${key}`).toBe(
            read(first, file, key),
          );
        }
      }
    }
  });
});
