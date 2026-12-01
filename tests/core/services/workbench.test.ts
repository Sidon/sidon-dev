import { describe, expect, it } from 'vitest';

import { InMemoryContentRepository } from '../../../src/adapters/content/in-memory-content-repository';
import type { ExplorerFolder, ExplorerNode } from '../../../src/core/domain/workbench';
import { allPages, buildTabs, loadWorkbench } from '../../../src/core/services/workbench';
import { experience, post, profile, project } from '../fixtures';

const repo = new InMemoryContentRepository({
  profiles: [profile],
  experiences: [experience('antiga', '2010-01', '2015-01'), experience('atual', '2025-01')],
  projects: [project('p2', 'atual', 2), project('p1', 'atual', 1)],
  posts: [
    post('velho', '2025-03-10', { tags: ['python'] }),
    post('novo', '2026-11-30', { tags: ['ia-aplicada'] }),
    post('rascunho', '2026-12-01', { draft: true, tags: ['ideias'] }),
    post('novo', '2026-11-30', { locale: 'en', tags: ['applied-ai'] }),
  ],
});

const PROD = { includeDrafts: false };
const DEV = { includeDrafts: true };

function names(nodes: ExplorerNode[]): unknown[] {
  return nodes.map((n) => (n.kind === 'file' ? n.name : { [n.name]: names(n.children) }));
}

describe('loadWorkbench', () => {
  it('o Explorer é gerado do conteúdo, em ordem', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'about' }, PROD);
    expect(names(wb.explorer)).toEqual([
      'sobre.md',
      { blog: ['README.md', { '2026': ['novo.md'] }, { '2025': ['velho.md'] }] },
      { experiencia: ['atual.md', 'antiga.md'] },
      { projetos: ['p1.md', 'p2.md'] },
      'formacao.md',
      'skills.json',
    ]);
  });

  it('as pastas começam abertas e os arquivos apontam para as rotas', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'about' }, PROD);
    const folder = wb.explorer[2] as ExplorerFolder;
    expect(folder.open).toBe(true);
    expect(folder.children[0]).toEqual({
      kind: 'file',
      name: 'atual.md',
      href: '/experiencia/atual',
    });
  });

  it('breadcrumb, arquivo e idiomas alternativos da página atual', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'project', slug: 'p1' }, PROD);
    expect(wb.breadcrumb).toEqual(['projetos', 'p1.md']);
    expect(wb.fileName).toBe('p1.md');
    expect(wb.alternates.map((a) => a.href)).toEqual(['/projetos/p1', '/en/projects/p1']);
  });

  it('um idioma sem conteúdo gera pastas vazias, sem quebrar', async () => {
    const wb = await loadWorkbench(repo, 'en', { kind: 'about' }, PROD);
    expect(names(wb.explorer)).toEqual([
      'about.md',
      { blog: ['README.md', { '2026': ['novo.md'] }] },
      { experience: [] },
      { projects: [] },
      'education.md',
      'skills.json',
    ]);
  });
});

describe('blog no workbench', () => {
  it('só o ano mais recente começa aberto', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'blog' }, PROD);
    const blog = wb.explorer[1] as ExplorerFolder;
    const years = blog.children.filter((n): n is ExplorerFolder => n.kind === 'folder');
    expect(years.map((y) => [y.name, y.open])).toEqual([
      ['2026', true],
      ['2025', false],
    ]);
  });

  it('rascunhos aparecem só com includeDrafts', async () => {
    const prod = await loadWorkbench(repo, 'pt', { kind: 'blog' }, PROD);
    const dev = await loadWorkbench(repo, 'pt', { kind: 'blog' }, DEV);
    expect(prod.timeline.map((e) => e.title)).toEqual(['Título novo', 'Título velho']);
    expect(dev.timeline.map((e) => e.title)).toEqual([
      'Título rascunho',
      'Título novo',
      'Título velho',
    ]);
  });

  it('a Timeline traz link, data ISO e data formatada', async () => {
    const wb = await loadWorkbench(repo, 'en', { kind: 'about' }, PROD);
    expect(wb.timeline).toEqual([
      { title: 'Título novo', href: '/en/blog/novo', date: '2026-11-30', label: 'Nov 30, 2026' },
    ]);
  });

  it('o post traduzido aponta para a tradução; sem tradução, para o índice', async () => {
    const translated = await loadWorkbench(
      repo,
      'pt',
      { kind: 'post', slug: 'novo', year: '2026' },
      PROD,
    );
    expect(translated.alternates).toEqual([
      { locale: 'pt', href: '/blog/novo', exact: true },
      { locale: 'en', href: '/en/blog/novo', exact: true },
    ]);
    const alone = await loadWorkbench(
      repo,
      'pt',
      { kind: 'post', slug: 'velho', year: '2025' },
      PROD,
    );
    expect(alone.alternates[1]).toEqual({ locale: 'en', href: '/en/blog', exact: false });
    expect(alone.breadcrumb).toEqual(['blog', '2025', 'velho.md']);
  });

  it('a página de tag leva ao índice do blog no outro idioma', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'tag', tag: 'python' }, PROD);
    expect(wb.alternates).toEqual([
      { locale: 'pt', href: '/blog/tags/python', exact: true },
      { locale: 'en', href: '/en/blog', exact: false },
    ]);
  });
});

describe('buildTabs', () => {
  it('a página inicial fica sempre aberta, e a atual ao lado', () => {
    expect(buildTabs('pt', { kind: 'about' })).toEqual([{ name: 'sobre.md', href: '/' }]);
    expect(buildTabs('en', { kind: 'skills' })).toEqual([
      { name: 'about.md', href: '/en' },
      { name: 'skills.json', href: '/en/skills' },
    ]);
  });
});

describe('allPages', () => {
  it('uma página por experiência, projeto, post e tag, mais as fixas', async () => {
    const pages = await allPages(repo, 'pt', PROD);
    expect(pages).toHaveLength(2 + 2 + 3 + 1 + 2 + 2);
    expect(pages).toContainEqual({ kind: 'project', slug: 'p1' });
    expect(pages).toContainEqual({ kind: 'post', slug: 'novo', year: '2026' });
    expect(pages).toContainEqual({ kind: 'tag', tag: 'ia-aplicada' });
  });

  it('rascunhos só geram página com includeDrafts', async () => {
    const prod = await allPages(repo, 'pt', PROD);
    const dev = await allPages(repo, 'pt', DEV);
    const slugs = (pages: typeof prod) => pages.flatMap((p) => (p.kind === 'post' ? [p.slug] : []));
    expect(slugs(prod)).not.toContain('rascunho');
    expect(slugs(dev)).toContain('rascunho');
  });
});
