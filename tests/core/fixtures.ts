import type { Post } from '../../src/core/domain/blog';
import type { Experience, Profile, Project } from '../../src/core/domain/resume';

export function experience(slug: string, start: string, end?: string): Experience {
  return {
    slug,
    locale: 'pt',
    role: 'Dev',
    company: slug,
    employment: 'Tempo integral',
    period: { start, end },
    location: 'SP',
    skills: [],
  };
}

export function project(slug: string, experienceSlug: string, order: number): Project {
  return { slug, locale: 'pt', title: slug, experience: experienceSlug, stack: [], order };
}

export const profile: Profile = {
  locale: 'pt',
  name: 'Fulano',
  headline: 'Dev',
  location: 'SP',
  topSkills: ['Python'],
  skills: ['Docker'],
  languages: [{ name: 'Português', level: 'Nativo' }],
};

export function post(
  slug: string,
  pubDate: string,
  options: Partial<Omit<Post, 'slug' | 'pubDate'>> = {},
): Post {
  return {
    slug,
    locale: 'pt',
    title: `Título ${slug}`,
    description: 'Descrição',
    pubDate,
    tags: [],
    draft: false,
    words: 400,
    ...options,
  };
}
