/**
 * Modelo do "workbench": a metáfora de IDE usada para navegar pelo site.
 * Tipos puros, sem dependência de UI ou do Astro.
 */
import type { Locale } from './locale';

export interface ExplorerFolder {
  kind: 'folder';
  name: string;
  children: ExplorerNode[];
  open?: boolean;
}

export interface ExplorerFile {
  kind: 'file';
  name: string;
  href: string;
}

export type ExplorerNode = ExplorerFolder | ExplorerFile;

/** Uma aba aberta no editor. */
export interface EditorTab {
  name: string;
  href: string;
}

/** Um post no painel Timeline: `date` em ISO, `label` já formatado no idioma. */
export interface TimelineEntry {
  title: string;
  href: string;
  date: string;
  label: string;
}

/** A página equivalente em um idioma. `exact: false` quando não há tradução e o link leva ao índice. */
export interface Alternate {
  locale: Locale;
  href: string;
  exact: boolean;
}

/** Item da status bar; com `href` vira link. */
export interface StatusItem {
  label: string;
  icon?: string;
  href?: string;
  title?: string;
  /** Idioma do destino do link (seletor de idioma). */
  hreflang?: string;
}

export type FileKind = 'markdown' | 'json' | 'other';

/** Tipo do arquivo pela extensão, usado para escolher o ícone. */
export function fileKind(name: string): FileKind {
  const ext = name.toLowerCase().split('.').pop();
  if (ext === 'md' || ext === 'mdx') return 'markdown';
  if (ext === 'json') return 'json';
  return 'other';
}

/**
 * Normaliza um caminho de página: tira a barra final, `.html` e `index`.
 * No build, `/blog/post` é gerado como `/blog/post.html`, e a raiz como `/index.html`.
 */
export function normalizePath(path: string): string {
  const p = path
    .replace(/\.html$/, '')
    .replace(/(^|\/)index$/, '$1')
    .replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/** Diz se dois caminhos apontam para a mesma página. */
export function samePath(a: string, b: string): boolean {
  return normalizePath(a) === normalizePath(b);
}
