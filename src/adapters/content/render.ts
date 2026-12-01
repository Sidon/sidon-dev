/**
 * Renderiza o corpo em markdown de uma entrada. Fica fora da porta
 * `ContentRepository` porque devolve um componente do Astro, que o core
 * não deve conhecer.
 */
import { getEntry, render } from 'astro:content';

import type { Locale } from '../../core/domain/locale';
import { entryId } from './entry-id';

type BodyCollection = 'profile' | 'experience' | 'projects' | 'education' | 'publications' | 'blog';

export async function renderBody(collection: BodyCollection, locale: Locale, slug?: string) {
  const id = collection === 'profile' ? locale : entryId(locale, slug ?? '');
  const entry = await getEntry(collection, id);
  if (!entry) throw new Error(`Entrada não encontrada: ${collection}/${id}`);
  const hasBody = (entry.body ?? '').trim().length > 0;
  const { Content, headings } = await render(entry);
  return { Content, headings, hasBody };
}
