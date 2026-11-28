/**
 * Mapa entre páginas e URLs. Cada página é identificada por um `PageRef`,
 * que é o mesmo nos dois idiomas: a página equivalente em outro idioma é
 * o mesmo `PageRef` com outro `Locale`.
 */
import { LOCALES, type Locale } from '../domain/locale';

export type PageRef =
  | { kind: 'about' }
  | { kind: 'experience'; slug: string }
  | { kind: 'project'; slug: string }
  | { kind: 'education' }
  | { kind: 'skills' };

export const DEFAULT_LOCALE: Locale = 'pt';

const SEGMENTS: Record<Locale, Record<'experience' | 'project' | 'education', string>> = {
  pt: { experience: 'experiencia', project: 'projetos', education: 'formacao' },
  en: { experience: 'experience', project: 'projects', education: 'education' },
};

const ABOUT_FILE: Record<Locale, string> = { pt: 'sobre.md', en: 'about.md' };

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
  }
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
  }
}

/** Pastas e arquivo da página, como no breadcrumb do VS Code. */
export function breadcrumbFor(locale: Locale, ref: PageRef): string[] {
  const file = fileNameFor(locale, ref);
  return ref.kind === 'experience' || ref.kind === 'project'
    ? [segment(locale, ref.kind), file]
    : [file];
}

/** A mesma página em todos os idiomas (para o seletor de idioma e o hreflang). */
export function alternatesFor(ref: PageRef): { locale: Locale; href: string }[] {
  return LOCALES.map((locale) => ({ locale, href: hrefFor(locale, ref) }));
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'pt' ? 'en' : 'pt';
}
