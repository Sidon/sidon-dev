import { describe, expect, it } from 'vitest';

import { fileKind, samePath } from '../../../src/core/domain/workbench';

describe('fileKind', () => {
  it.each([
    ['sobre.md', 'markdown'],
    ['post.MDX', 'markdown'],
    ['skills.json', 'json'],
    ['publicacoes.bib', 'other'],
    ['README', 'other'],
  ])('%s → %s', (name, kind) => {
    expect(fileKind(name)).toBe(kind);
  });
});

describe('samePath', () => {
  it('ignora a barra final', () => {
    expect(samePath('/blog/', '/blog')).toBe(true);
  });

  it('mantém a raiz', () => {
    expect(samePath('/', '/')).toBe(true);
    expect(samePath('/', '/blog')).toBe(false);
  });

  it('diferencia caminhos distintos', () => {
    expect(samePath('/blog/a', '/blog/b')).toBe(false);
  });
});
