import { describe, expect, it } from 'vitest';

import {
  alternatesFor,
  breadcrumbFor,
  fileNameFor,
  hrefFor,
  otherLocale,
  type PageRef,
} from '../../../src/core/services/routes';

describe('hrefFor', () => {
  it.each<[PageRef, string, string]>([
    [{ kind: 'about' }, '/', '/en'],
    [
      { kind: 'experience', slug: 'petrobras' },
      '/experiencia/petrobras',
      '/en/experience/petrobras',
    ],
    [{ kind: 'project', slug: 'oidc-sso' }, '/projetos/oidc-sso', '/en/projects/oidc-sso'],
    [{ kind: 'education' }, '/formacao', '/en/education'],
    [{ kind: 'skills' }, '/skills', '/en/skills'],
  ])('%j → %s e %s', (ref, pt, en) => {
    expect(hrefFor('pt', ref)).toBe(pt);
    expect(hrefFor('en', ref)).toBe(en);
  });
});

describe('fileNameFor e breadcrumbFor', () => {
  it('a página inicial é sobre.md / about.md', () => {
    expect(fileNameFor('pt', { kind: 'about' })).toBe('sobre.md');
    expect(fileNameFor('en', { kind: 'about' })).toBe('about.md');
  });

  it('skills é JSON', () => {
    expect(fileNameFor('en', { kind: 'skills' })).toBe('skills.json');
  });

  it('experiências e projetos ficam dentro da pasta da seção', () => {
    expect(breadcrumbFor('pt', { kind: 'experience', slug: 'rause' })).toEqual([
      'experiencia',
      'rause.md',
    ]);
    expect(breadcrumbFor('en', { kind: 'education' })).toEqual(['education.md']);
  });
});

describe('alternatesFor', () => {
  it('a mesma página em cada idioma', () => {
    expect(alternatesFor({ kind: 'project', slug: 'x' })).toEqual([
      { locale: 'pt', href: '/projetos/x' },
      { locale: 'en', href: '/en/projects/x' },
    ]);
  });

  it('otherLocale alterna entre os dois idiomas', () => {
    expect(otherLocale('pt')).toBe('en');
    expect(otherLocale('en')).toBe('pt');
  });
});
