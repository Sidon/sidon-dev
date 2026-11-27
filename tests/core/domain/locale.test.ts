import { describe, expect, it } from 'vitest';

import { isLocale, LOCALES } from '../../../src/core/domain/locale';

describe('isLocale', () => {
  it.each(LOCALES)('aceita %s', (locale) => {
    expect(isLocale(locale)).toBe(true);
  });

  it.each(['es', 'PT', ''])('rejeita %j', (value) => {
    expect(isLocale(value)).toBe(false);
  });
});
