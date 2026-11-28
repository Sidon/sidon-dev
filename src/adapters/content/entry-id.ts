import { isLocale, type Locale } from '../../core/domain/locale';

/** "en/petrobras" → { locale: 'en', slug: 'petrobras' }. */
export function parseEntryId(id: string): { locale: Locale; slug: string } {
  const [locale, slug, ...rest] = id.split('/');
  if (!locale || !isLocale(locale) || !slug || rest.length > 0) {
    throw new Error(`Entrada fora do padrão <idioma>/<slug>: "${id}"`);
  }
  return { locale, slug };
}

export function entryId(locale: Locale, slug: string): string {
  return `${locale}/${slug}`;
}
