/**
 * Monta o workbench (Explorer, abas, Timeline) a partir do conteúdo. O Explorer
 * não é escrito à mão: cada experiência, projeto e post vira um arquivo.
 */
import { formatDate } from '../domain/dates';
import { postYear, type Post } from '../domain/blog';
import { LOCALES, type Locale } from '../domain/locale';
import type { Experience, Project } from '../domain/resume';
import type { Alternate, EditorTab, ExplorerNode, TimelineEntry } from '../domain/workbench';
import type { ContentRepository } from '../ports/content-repository';
import { postsByTag, postsByYear, visiblePosts, type BlogOptions } from './blog';
import { sortExperiences, sortProjects } from './resume';
import {
  BLOG_SEGMENT,
  alternatesFor,
  breadcrumbFor,
  fileNameFor,
  hrefFor,
  segment,
  type PageRef,
} from './routes';

/** Quantos posts o painel Timeline mostra. */
export const TIMELINE_SIZE = 5;

function file(locale: Locale, ref: PageRef): ExplorerNode {
  return { kind: 'file', name: fileNameFor(locale, ref), href: hrefFor(locale, ref) };
}

export function postRef(post: Post): PageRef {
  return { kind: 'post', slug: post.slug, year: postYear(post) };
}

/** Pasta `blog/`: o README (índice) e uma pasta por ano; só o ano mais recente fica aberto. */
function blogFolder(locale: Locale, posts: readonly Post[]): ExplorerNode {
  return {
    kind: 'folder',
    name: BLOG_SEGMENT,
    open: true,
    children: [
      file(locale, { kind: 'blog' }),
      ...postsByYear(posts).map(({ year, posts: list }, i) => ({
        kind: 'folder' as const,
        name: year,
        open: i === 0,
        children: list.map((p) => file(locale, postRef(p))),
      })),
    ],
  };
}

export function buildExplorer(
  locale: Locale,
  experiences: readonly Experience[],
  projects: readonly Project[],
  posts: readonly Post[] = [],
): ExplorerNode[] {
  return [
    file(locale, { kind: 'about' }),
    blogFolder(locale, posts),
    {
      kind: 'folder',
      name: segment(locale, 'experience'),
      open: true,
      children: sortExperiences(experiences).map((e) =>
        file(locale, { kind: 'experience', slug: e.slug }),
      ),
    },
    {
      kind: 'folder',
      name: segment(locale, 'project'),
      open: true,
      children: sortProjects(projects, experiences).map((p) =>
        file(locale, { kind: 'project', slug: p.slug }),
      ),
    },
    file(locale, { kind: 'education' }),
    file(locale, { kind: 'skills' }),
  ];
}

/** Os últimos posts, para o painel Timeline. `posts` já vem filtrado e ordenado. */
export function buildTimeline(locale: Locale, posts: readonly Post[]): TimelineEntry[] {
  return posts.slice(0, TIMELINE_SIZE).map((p) => ({
    title: p.title,
    href: hrefFor(locale, postRef(p)),
    date: p.pubDate,
    label: formatDate(p.pubDate, locale),
  }));
}

/** Abas abertas: a página inicial fica sempre aberta, e a página atual ao lado. */
export function buildTabs(locale: Locale, current: PageRef): EditorTab[] {
  const about = {
    name: fileNameFor(locale, { kind: 'about' }),
    href: hrefFor(locale, { kind: 'about' }),
  };
  if (current.kind === 'about') return [about];
  return [about, { name: fileNameFor(locale, current), href: hrefFor(locale, current) }];
}

export interface Workbench {
  explorer: ExplorerNode[];
  tabs: EditorTab[];
  timeline: TimelineEntry[];
  breadcrumb: string[];
  fileName: string;
  alternates: Alternate[];
}

/** Lê os posts visíveis de cada idioma (para achar a tradução de um post). */
async function postsPerLocale(
  repo: ContentRepository,
  locales: readonly Locale[],
  options: BlogOptions,
): Promise<Map<Locale, Post[]>> {
  const lists = await Promise.all(locales.map((l) => repo.posts(l)));
  return new Map(locales.map((l, i) => [l, visiblePosts(lists[i], options)]));
}

/** Tudo o que o shell precisa para mostrar uma página, lido pela porta. */
export async function loadWorkbench(
  repo: ContentRepository,
  locale: Locale,
  current: PageRef,
  options: BlogOptions,
): Promise<Workbench> {
  const [experiences, projects, postsOf] = await Promise.all([
    repo.experiences(locale),
    repo.projects(locale),
    postsPerLocale(repo, LOCALES, options),
  ]);
  const posts = postsOf.get(locale) ?? [];
  const findPost = (l: Locale, slug: string) => {
    const post = postsOf.get(l)?.find((p) => p.slug === slug);
    return post && postYear(post);
  };
  return {
    explorer: buildExplorer(locale, experiences, projects, posts),
    tabs: buildTabs(locale, current),
    timeline: buildTimeline(locale, posts),
    breadcrumb: breadcrumbFor(locale, current),
    fileName: fileNameFor(locale, current),
    alternates: alternatesFor(current, { from: locale, findPost }),
  };
}

/** Todas as páginas do site num idioma, para gerar as rotas estáticas. */
export async function allPages(
  repo: ContentRepository,
  locale: Locale,
  options: BlogOptions,
): Promise<PageRef[]> {
  const [experiences, projects, all] = await Promise.all([
    repo.experiences(locale),
    repo.projects(locale),
    repo.posts(locale),
  ]);
  const posts = visiblePosts(all, options);
  return [
    { kind: 'about' },
    ...experiences.map((e) => ({ kind: 'experience' as const, slug: e.slug })),
    ...projects.map((p) => ({ kind: 'project' as const, slug: p.slug })),
    { kind: 'education' },
    { kind: 'skills' },
    { kind: 'blog' },
    ...posts.map(postRef),
    ...postsByTag(posts).map((g) => ({ kind: 'tag' as const, tag: g.slug })),
  ];
}
