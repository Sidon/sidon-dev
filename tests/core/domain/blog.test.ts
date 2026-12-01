import { describe, expect, it } from 'vitest';

import {
  countWords,
  isPostDate,
  postYear,
  readingMinutes,
  tagSlug,
} from '../../../src/core/domain/blog';

describe('isPostDate', () => {
  it.each(['2026-12-01', '2024-02-29'])('aceita %s', (d) => expect(isPostDate(d)).toBe(true));
  it.each(['2026-12', '2026-13-01', '2025-02-29', '01/12/2026', ''])('recusa %s', (d) =>
    expect(isPostDate(d)).toBe(false),
  );
});

describe('postYear', () => {
  it('é o ano do pubDate', () => expect(postYear({ pubDate: '2026-12-01' })).toBe('2026'));
});

describe('countWords', () => {
  it('conta palavras com acento, hífen e apóstrofo como uma só', () => {
    expect(countWords("Arquitetura hexagonal, bem-feita: it's não-trivial.")).toBe(5);
  });

  it('ignora blocos de código, comentários, tags e endereços de links', () => {
    const md = [
      'Um [link útil](https://exemplo.com/caminho/longo) aqui.',
      '',
      '```python',
      'print("isto não conta")',
      '```',
      '',
      '<!-- nem isto -->',
      '<Componente prop="x" />',
      'Fim com `código inline`.',
    ].join('\n');
    expect(countWords(md)).toBe(8);
  });

  it('ignora imports do MDX', () => {
    expect(countWords("import Foo from './Foo.astro';\n\nDuas palavras")).toBe(2);
  });

  it('texto vazio tem zero palavras', () => expect(countWords('')).toBe(0));
});

describe('readingMinutes', () => {
  it.each([
    [0, 1],
    [200, 1],
    [201, 2],
    [2100, 11],
  ])('%i palavras → %i min', (words, minutes) => {
    expect(readingMinutes(words)).toBe(minutes);
  });
});

describe('tagSlug', () => {
  it.each([
    ['segurança', 'seguranca'],
    ['IA Aplicada', 'ia-aplicada'],
    ['C++ / Rust', 'c-rust'],
    ['claude-code', 'claude-code'],
  ])('%s → %s', (tag, slug) => expect(tagSlug(tag)).toBe(slug));
});
