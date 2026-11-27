/**
 * Dados fictícios do workbench, usados enquanto o conteúdo real não existe (etapa 2).
 * Na etapa 3, o Explorer passa a ser gerado a partir das Content Collections.
 */
import type { EditorTab, ExplorerNode, StatusItem } from '../../core/domain/workbench';

export const SITE_NAME = 'sidon.dev';
export const GITHUB_URL = 'https://github.com/Sidon/sidon-dev';

export const demoExplorer: ExplorerNode[] = [
  { kind: 'file', name: 'sobre.md', href: '/' },
  {
    kind: 'folder',
    name: 'experiencia',
    open: true,
    children: [
      { kind: 'file', name: 'empresa-a.md', href: '/styleguide#empresa-a' },
      { kind: 'file', name: 'empresa-b.md', href: '/styleguide#empresa-b' },
    ],
  },
  {
    kind: 'folder',
    name: 'blog',
    children: [
      {
        kind: 'folder',
        name: '2026',
        children: [{ kind: 'file', name: 'primeiro-post.md', href: '/styleguide#post' }],
      },
    ],
  },
  { kind: 'file', name: 'skills.json', href: '/styleguide#skills' },
  { kind: 'file', name: 'styleguide.md', href: '/styleguide' },
];

export const demoTabs: EditorTab[] = [
  { name: 'sobre.md', href: '/' },
  { name: 'styleguide.md', href: '/styleguide' },
];

export const demoStatus: { left: StatusItem[]; right: StatusItem[] } = {
  left: [
    { label: 'main', icon: 'git-branch', href: GITHUB_URL, title: 'Código-fonte no GitHub' },
    { label: 'São Paulo, Brasil', icon: 'location' },
  ],
  right: [
    { label: 'Markdown', title: 'Tipo do arquivo' },
    {
      label: 'Ícones: Codicons (CC BY 4.0)',
      href: 'https://github.com/microsoft/vscode-codicons',
      title: 'Ícones © Microsoft, licença CC BY 4.0',
    },
    { label: 'PT-BR', icon: 'globe', title: 'Idioma' },
  ],
};

export const demoTimeline = [
  { title: 'Primeiro post (exemplo)', href: '/styleguide#post', date: '2026-12-01' },
];
