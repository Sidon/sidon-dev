import { describe, expect, it } from 'vitest';

import { entryId, parseEntryId } from '../../../src/adapters/content/entry-id';

describe('parseEntryId', () => {
  it('separa idioma e slug', () => {
    expect(parseEntryId('en/petrobras')).toEqual({ locale: 'en', slug: 'petrobras' });
    expect(entryId('pt', 'rause')).toBe('pt/rause');
  });

  it.each(['petrobras', 'es/petrobras', 'pt/a/b', 'pt/'])('rejeita "%s"', (id) => {
    expect(() => parseEntryId(id)).toThrow(/<idioma>\/<slug>/);
  });
});
