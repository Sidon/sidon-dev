/** Posts do blog. Tipos e regras puras, sem dependência do Astro. */
import type { Locale } from './locale';

/** Data completa, `AAAA-MM-DD`. */
export type PostDate = string;

/**
 * Imagem do post (ex.: ícone do projeto). Mesmo formato dos metadados de
 * imagem do Astro, para a UI otimizar sem o core conhecer o Astro.
 */
export interface PostImage {
  src: string;
  width: number;
  height: number;
  format: string;
  alt: string;
}

export interface Post {
  slug: string;
  locale: Locale;
  title: string;
  description: string;
  pubDate: PostDate;
  updatedDate?: PostDate;
  tags: string[];
  cover?: PostImage;
  /** Rascunhos aparecem no servidor de desenvolvimento e nunca no build de produção. */
  draft: boolean;
  /** Palavras do texto, sem contar blocos de código. */
  words: number;
}

export function isPostDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function postYear(post: Pick<Post, 'pubDate'>): string {
  return post.pubDate.slice(0, 4);
}

/**
 * Conta as palavras de um texto em Markdown ou MDX. Blocos de código,
 * imports, tags HTML/JSX e endereços de links ficam de fora.
 */
export function countWords(markdown: string): number {
  const text = markdown
    .replace(/^(```|~~~)[\s\S]*?^\1\s*$/gm, ' ')
    .replace(/^(import|export)\s.*$/gm, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`[^`]*`/g, (code) => code.slice(1, -1));
  return text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

/** Minutos de leitura, arredondados para cima, com mínimo de 1. */
export function readingMinutes(words: number, wordsPerMinute = 200): number {
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/** Slug de uma tag para a URL: minúsculas, sem acento, com hífens. */
export function tagSlug(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
