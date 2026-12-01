import { describe, expect, it } from 'vitest';

import {
  alternatesFor,
  breadcrumbFor,
  fileNameFor,
  hrefFor,
  otherLocale,
  rssHref,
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
    [{ kind: 'blog' }, '/blog', '/en/blog'],
    [{ kind: 'post', slug: 'meu-post', year: '2026' }, '/blog/meu-post', '/en/blog/meu-post'],
    [{ kind: 'tag', tag: 'Segurança' }, '/blog/tags/seguranca', '/en/blog/tags/seguranca'],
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

  it('posts ficam em blog/<ano>/, e o índice é o README da pasta', () => {
    expect(breadcrumbFor('pt', { kind: 'post', slug: 'x', year: '2026' })).toEqual([
      'blog',
      '2026',
      'x.md',
    ]);
    expect(breadcrumbFor('en', { kind: 'blog' })).toEqual(['blog', 'README.md']);
    expect(breadcrumbFor('pt', { kind: 'tag', tag: 'python' })).toEqual([
      'blog',
      'tags',
      'python.md',
    ]);
  });

  it('o RSS fica na raiz de cada idioma', () => {
    expect(rssHref('pt')).toBe('/rss.xml');
    expect(rssHref('en')).toBe('/en/rss.xml');
  });
});

describe('alternatesFor', () => {
  it('a mesma página em cada idioma', () => {
    expect(alternatesFor({ kind: 'project', slug: 'x' })).toEqual([
      { locale: 'pt', href: '/projetos/x', exact: true },
      { locale: 'en', href: '/en/projects/x', exact: true },
    ]);
  });

  it('post sem tradução leva ao índice do blog do outro idioma', () => {
    const ref: PageRef = { kind: 'post', slug: 'x', year: '2026' };
    const findPost = (locale: string) => (locale === 'pt' ? '2026' : undefined);
    expect(alternatesFor(ref, { from: 'pt', findPost })).toEqual([
      { locale: 'pt', href: '/blog/x', exact: true },
      { locale: 'en', href: '/en/blog', exact: false },
    ]);
  });

  it('otherLocale alterna entre os dois idiomas', () => {
    expect(otherLocale('pt')).toBe('en');
    expect(otherLocale('en')).toBe('pt');
  });
});
