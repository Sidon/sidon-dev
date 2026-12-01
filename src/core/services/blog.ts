/** Regras do blog: o que aparece, em que ordem e como se agrupa. */
import { postYear, tagSlug, type Post } from '../domain/blog';

export interface BlogOptions {
  /** Mostrar rascunhos (só no servidor de desenvolvimento). */
  includeDrafts: boolean;
}

/** Mais recentes primeiro; no mesmo dia, ordem alfabética do slug. */
export function sortPosts(posts: readonly Post[]): Post[] {
  return [...posts].sort(
    (a, b) => b.pubDate.localeCompare(a.pubDate) || a.slug.localeCompare(b.slug),
  );
}

/** Posts que podem aparecer no site, já ordenados. */
export function visiblePosts(posts: readonly Post[], options: BlogOptions): Post[] {
  return sortPosts(options.includeDrafts ? posts : posts.filter((p) => !p.draft));
}

export interface YearGroup {
  year: string;
  posts: Post[];
}

/** Posts agrupados por ano de publicação, do ano mais recente para o mais antigo. */
export function postsByYear(posts: readonly Post[]): YearGroup[] {
  const groups = new Map<string, Post[]>();
  for (const post of sortPosts(posts)) {
    const year = postYear(post);
    groups.set(year, [...(groups.get(year) ?? []), post]);
  }
  return [...groups].map(([year, list]) => ({ year, posts: list }));
}

export interface TagGroup {
  tag: string;
  slug: string;
  posts: Post[];
}

/** Uma entrada por tag (agrupada pelo slug), em ordem alfabética, com os posts dela. */
export function postsByTag(posts: readonly Post[]): TagGroup[] {
  const groups = new Map<string, TagGroup>();
  for (const post of sortPosts(posts)) {
    for (const tag of post.tags) {
      const slug = tagSlug(tag);
      const group = groups.get(slug) ?? { tag, slug, posts: [] };
      if (!group.posts.includes(post)) group.posts.push(post);
      groups.set(slug, group);
    }
  }
  return [...groups.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}

/**
 * Posts relacionados: os que têm mais tags em comum com o post; no empate,
 * os mais recentes. Posts sem nenhuma tag em comum ficam de fora.
 */
export function relatedPosts(post: Post, posts: readonly Post[], limit = 3): Post[] {
  const tags = new Set(post.tags.map(tagSlug));
  return sortPosts(posts)
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, shared: p.tags.filter((t) => tags.has(tagSlug(t))).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map(({ p }) => p);
}
