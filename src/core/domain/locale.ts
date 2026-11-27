/** Idiomas suportados pelo site. */
export const LOCALES = ['pt', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
