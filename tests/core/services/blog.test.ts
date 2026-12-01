import { describe, expect, it } from 'vitest';

import {
  postsByTag,
  postsByYear,
  relatedPosts,
  sortPosts,
  visiblePosts,
} from '../../../src/core/services/blog';
import { post } from '../fixtures';

const a = post('a', '2025-05-01', { tags: ['python', 'arquitetura'] });
const b = post('b', '2026-01-10', { tags: ['python'] });
const c = post('c', '2026-01-10', { tags: ['ia'] });
const d = post('d', '2026-06-01', { tags: ['python', 'arquitetura'], draft: true });
const all = [a, b, c, d];
const slugs = (posts: { slug: string }[]) => posts.map((p) => p.slug);

describe('sortPosts', () => {
  it('mais recentes primeiro; no mesmo dia, pelo slug', () => {
    expect(slugs(sortPosts(all))).toEqual(['d', 'b', 'c', 'a']);
  });

  it('não altera a lista original', () => {
    const list = [a, b];
    sortPosts(list);
    expect(list).toEqual([a, b]);
  });
});

describe('visiblePosts', () => {
  it('em produção, sem rascunhos', () => {
    expect(slugs(visiblePosts(all, { includeDrafts: false }))).toEqual(['b', 'c', 'a']);
  });

  it('em desenvolvimento, com rascunhos', () => {
    expect(slugs(visiblePosts(all, { includeDrafts: true }))).toEqual(['d', 'b', 'c', 'a']);
  });
});

describe('postsByYear', () => {
  it('agrupa por ano, do mais recente ao mais antigo', () => {
    expect(postsByYear(all).map((g) => [g.year, slugs(g.posts)])).toEqual([
      ['2026', ['d', 'b', 'c']],
      ['2025', ['a']],
    ]);
  });

  it('lista vazia, nenhum grupo', () => expect(postsByYear([])).toEqual([]));
});

describe('postsByTag', () => {
  it('uma entrada por tag, em ordem alfabética, com os posts mais recentes primeiro', () => {
    expect(postsByTag([a, b, c]).map((g) => [g.slug, slugs(g.posts)])).toEqual([
      ['arquitetura', ['a']],
      ['ia', ['c']],
      ['python', ['b', 'a']],
    ]);
  });

  it('tags com o mesmo slug viram uma só, e o post não se repete', () => {
    const x = post('x', '2026-01-01', { tags: ['Segurança', 'seguranca'] });
    const y = post('y', '2025-01-01', { tags: ['seguranca'] });
    expect(postsByTag([x, y])).toEqual([{ tag: 'Segurança', slug: 'seguranca', posts: [x, y] }]);
  });
});

describe('relatedPosts', () => {
  it('mais tags em comum primeiro; no empate, o mais recente', () => {
    const e = post('e', '2026-03-01', { tags: ['python'] });
    expect(slugs(relatedPosts(a, [a, b, d, e]))).toEqual(['d', 'e', 'b']);
  });

  it('não inclui o próprio post nem posts sem tag em comum', () => {
    expect(slugs(relatedPosts(c, all))).toEqual([]);
  });

  it('respeita o limite', () => {
    expect(relatedPosts(a, all, 1)).toHaveLength(1);
  });
});
