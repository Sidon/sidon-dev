import { describe, expect, it } from 'vitest';

import { InMemoryContentRepository } from '../../../src/adapters/content/in-memory-content-repository';
import type { ExplorerFolder, ExplorerNode } from '../../../src/core/domain/workbench';
import { allPages, buildTabs, loadWorkbench } from '../../../src/core/services/workbench';
import { experience, profile, project } from '../fixtures';

const repo = new InMemoryContentRepository({
  profiles: [profile],
  experiences: [experience('antiga', '2010-01', '2015-01'), experience('atual', '2025-01')],
  projects: [project('p2', 'atual', 2), project('p1', 'atual', 1)],
});

function names(nodes: ExplorerNode[]): unknown[] {
  return nodes.map((n) => (n.kind === 'file' ? n.name : { [n.name]: names(n.children) }));
}

describe('loadWorkbench', () => {
  it('o Explorer é gerado do conteúdo, em ordem', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'about' });
    expect(names(wb.explorer)).toEqual([
      'sobre.md',
      { experiencia: ['atual.md', 'antiga.md'] },
      { projetos: ['p1.md', 'p2.md'] },
      'formacao.md',
      'skills.json',
    ]);
  });

  it('as pastas começam abertas e os arquivos apontam para as rotas', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'about' });
    const folder = wb.explorer[1] as ExplorerFolder;
    expect(folder.open).toBe(true);
    expect(folder.children[0]).toEqual({
      kind: 'file',
      name: 'atual.md',
      href: '/experiencia/atual',
    });
  });

  it('breadcrumb, arquivo e idiomas alternativos da página atual', async () => {
    const wb = await loadWorkbench(repo, 'pt', { kind: 'project', slug: 'p1' });
    expect(wb.breadcrumb).toEqual(['projetos', 'p1.md']);
    expect(wb.fileName).toBe('p1.md');
    expect(wb.alternates.map((a) => a.href)).toEqual(['/projetos/p1', '/en/projects/p1']);
  });

  it('um idioma sem conteúdo gera pastas vazias, sem quebrar', async () => {
    const wb = await loadWorkbench(repo, 'en', { kind: 'about' });
    expect(names(wb.explorer)).toEqual([
      'about.md',
      { experience: [] },
      { projects: [] },
      'education.md',
      'skills.json',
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
  it('uma página por experiência e por projeto, mais as fixas', async () => {
    const pages = await allPages(repo, 'pt');
    expect(pages).toHaveLength(2 + 2 + 3);
    expect(pages).toContainEqual({ kind: 'project', slug: 'p1' });
  });
});
