/**
 * Adaptador das Content Collections do Astro para a porta `ContentRepository`.
 * Só converte formatos: regras de ordenação e agrupamento ficam no core.
 */
import { getCollection, getEntry } from 'astro:content';

import { countWords, type Post } from '../../core/domain/blog';
import type { Locale } from '../../core/domain/locale';
import type {
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Publication,
} from '../../core/domain/resume';
import type { ContentRepository } from '../../core/ports/content-repository';
import { parseEntryId } from './entry-id';

type Collection = 'experience' | 'projects' | 'education' | 'publications' | 'blog';

async function ofLocale<C extends Collection>(collection: C, locale: Locale) {
  const entries = await getCollection(collection);
  return entries
    .map((entry) => ({ entry, ...parseEntryId(entry.id) }))
    .filter((e) => e.locale === locale);
}

export class AstroContentRepository implements ContentRepository {
  async profile(locale: Locale): Promise<Profile> {
    const entry = await getEntry('profile', locale);
    if (!entry) throw new Error(`Perfil não encontrado: src/content/profile/${locale}.md`);
    return { locale, ...entry.data };
  }

  async experiences(locale: Locale): Promise<Experience[]> {
    return (await ofLocale('experience', locale)).map(({ entry, slug }) => {
      const { start, end, ...data } = entry.data;
      return { slug, locale, ...data, period: { start, end } };
    });
  }

  async projects(locale: Locale): Promise<Project[]> {
    return (await ofLocale('projects', locale)).map(({ entry, slug }) => ({
      slug,
      locale,
      ...entry.data,
    }));
  }

  async education(locale: Locale): Promise<Education[]> {
    return (await ofLocale('education', locale)).map(({ entry, slug }) => {
      const { start, end, ...data } = entry.data;
      return { slug, locale, ...data, period: { start, end } };
    });
  }

  async publications(locale: Locale): Promise<Publication[]> {
    return (await ofLocale('publications', locale)).map(({ entry, slug }) => ({
      slug,
      locale,
      ...entry.data,
    }));
  }

  async certifications(): Promise<Certification[]> {
    return (await getCollection('certifications')).map((entry) => entry.data);
  }

  async posts(locale: Locale): Promise<Post[]> {
    return (await ofLocale('blog', locale)).map(({ entry, slug }) => {
      const { cover, coverAlt, ...data } = entry.data;
      return {
        slug,
        locale,
        ...data,
        cover: cover && { ...cover, alt: coverAlt ?? '' },
        words: countWords(entry.body ?? ''),
      };
    });
  }
}
