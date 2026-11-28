/**
 * Monta o workbench (Explorer, abas) a partir do conteúdo. O Explorer não é
 * escrito à mão: cada experiência e cada projeto vira um arquivo.
 */
import type { Locale } from '../domain/locale';
import type { Experience, Project } from '../domain/resume';
import type { EditorTab, ExplorerNode } from '../domain/workbench';
import type { ContentRepository } from '../ports/content-repository';
import { sortExperiences, sortProjects } from './resume';
import {
  alternatesFor,
  breadcrumbFor,
  fileNameFor,
  hrefFor,
  segment,
  type PageRef,
} from './routes';

function file(locale: Locale, ref: PageRef): ExplorerNode {
  return { kind: 'file', name: fileNameFor(locale, ref), href: hrefFor(locale, ref) };
}

export function buildExplorer(
  locale: Locale,
  experiences: readonly Experience[],
  projects: readonly Project[],
): ExplorerNode[] {
  return [
    file(locale, { kind: 'about' }),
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
  breadcrumb: string[];
  fileName: string;
  alternates: { locale: Locale; href: string }[];
}

/** Tudo o que o shell precisa para mostrar uma página, lido pela porta. */
export async function loadWorkbench(
  repo: ContentRepository,
  locale: Locale,
  current: PageRef,
): Promise<Workbench> {
  const [experiences, projects] = await Promise.all([
    repo.experiences(locale),
    repo.projects(locale),
  ]);
  return {
    explorer: buildExplorer(locale, experiences, projects),
    tabs: buildTabs(locale, current),
    breadcrumb: breadcrumbFor(locale, current),
    fileName: fileNameFor(locale, current),
    alternates: alternatesFor(current),
  };
}

/** Todas as páginas do site num idioma, para gerar as rotas estáticas. */
export async function allPages(repo: ContentRepository, locale: Locale): Promise<PageRef[]> {
  const [experiences, projects] = await Promise.all([
    repo.experiences(locale),
    repo.projects(locale),
  ]);
  return [
    { kind: 'about' },
    ...experiences.map((e) => ({ kind: 'experience' as const, slug: e.slug })),
    ...projects.map((p) => ({ kind: 'project' as const, slug: p.slug })),
    { kind: 'education' },
    { kind: 'skills' },
  ];
}
