/**
 * Mapa entre páginas e URLs. Cada página é identificada por um `PageRef`,
 * que é o mesmo nos dois idiomas: a página equivalente em outro idioma é
 * o mesmo `PageRef` com outro `Locale`.
 */
import { tagSlug } from '../domain/blog';
import { LOCALES, type Locale } from '../domain/locale';
import type { Alternate } from '../domain/workbench';

export type PageRef =
  | { kind: 'about' }
  | { kind: 'experience'; slug: string }
  | { kind: 'project'; slug: string }
  | { kind: 'education' }
  | { kind: 'skills' }
  | { kind: 'blog' }
  | { kind: 'post'; slug: string; year: string }
  | { kind: 'tag'; tag: string };

export const DEFAULT_LOCALE: Locale = 'pt';

const SEGMENTS: Record<Locale, Record<'experience' | 'project' | 'education', string>> = {
  pt: { experience: 'experiencia', project: 'projetos', education: 'formacao' },
  en: { experience: 'experience', project: 'projects', education: 'education' },
};

const ABOUT_FILE: Record<Locale, string> = { pt: 'sobre.md', en: 'about.md' };

/** Pasta do blog no Explorer e na URL (igual nos dois idiomas). */
export const BLOG_SEGMENT = 'blog';
/** O índice do blog aparece no Explorer como o README da pasta. */
const BLOG_INDEX_FILE = 'README.md';

/** Prefixo do idioma na URL: o idioma padrão fica na raiz. */
export function localePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '' : `/${locale}`;
}

/** Segmento de URL (e nome de pasta no Explorer) de uma seção. */
export function segment(locale: Locale, kind: 'experience' | 'project' | 'education'): string {
  return SEGMENTS[locale][kind];
}

export function hrefFor(locale: Locale, ref: PageRef): string {
  const prefix = localePrefix(locale);
  switch (ref.kind) {
    case 'about':
      return prefix || '/';
    case 'experience':
    case 'project':
      return `${prefix}/${segment(locale, ref.kind)}/${ref.slug}`;
    case 'education':
      return `${prefix}/${segment(locale, 'education')}`;
    case 'skills':
      return `${prefix}/skills`;
    case 'blog':
      return `${prefix}/${BLOG_SEGMENT}`;
    case 'post':
      return `${prefix}/${BLOG_SEGMENT}/${ref.slug}`;
    case 'tag':
      return `${prefix}/${BLOG_SEGMENT}/tags/${tagSlug(ref.tag)}`;
  }
}

/** Feed RSS do idioma. */
export function rssHref(locale: Locale): string {
  return `${localePrefix(locale)}/rss.xml`;
}

/** Nome do "arquivo" que representa a página no Explorer, nas abas e no breadcrumb. */
export function fileNameFor(locale: Locale, ref: PageRef): string {
  switch (ref.kind) {
    case 'about':
      return ABOUT_FILE[locale];
    case 'experience':
    case 'project':
      return `${ref.slug}.md`;
    case 'education':
      return `${segment(locale, 'education')}.md`;
    case 'skills':
      return 'skills.json';
    case 'blog':
      return BLOG_INDEX_FILE;
    case 'post':
      return `${ref.slug}.md`;
    case 'tag':
      return `${tagSlug(ref.tag)}.md`;
  }
}

/** Pastas e arquivo da página, como no breadcrumb do VS Code. */
export function breadcrumbFor(locale: Locale, ref: PageRef): string[] {
  const file = fileNameFor(locale, ref);
  switch (ref.kind) {
    case 'experience':
    case 'project':
      return [segment(locale, ref.kind), file];
    case 'blog':
      return [BLOG_SEGMENT, file];
    case 'post':
      return [BLOG_SEGMENT, ref.year, file];
    case 'tag':
      return [BLOG_SEGMENT, 'tags', file];
    default:
      return [file];
  }
}

/** Ano de publicação do post num idioma, ou `undefined` se ele não existe nesse idioma. */
export type PostLookup = (locale: Locale, slug: string) => string | undefined;

/**
 * A página equivalente em cada idioma (para o seletor de idioma e o hreflang).
 * Um post sem tradução e as páginas de tag (as tags são traduzidas) levam ao
 * índice do blog do outro idioma, marcado como `exact: false`.
 */
export function alternatesFor(
  ref: PageRef,
  options: { from?: Locale; findPost?: PostLookup } = {},
): Alternate[] {
  return LOCALES.map((locale) => {
    const target = equivalent(ref, locale, options);
    return { locale, href: hrefFor(locale, target ?? { kind: 'blog' }), exact: !!target };
  });
}

function equivalent(
  ref: PageRef,
  locale: Locale,
  { from, findPost }: { from?: Locale; findPost?: PostLookup },
): PageRef | undefined {
  if (locale === from) return ref;
  if (ref.kind === 'tag') return undefined;
  if (ref.kind === 'post') {
    const year = findPost ? findPost(locale, ref.slug) : ref.year;
    return year ? { ...ref, year } : undefined;
  }
  return ref;
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'pt' ? 'en' : 'pt';
}
