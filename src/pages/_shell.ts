/**
 * Composição: liga o adaptador de conteúdo ao core e monta as props do shell.
 * O "_" no nome impede o Astro de tratar este arquivo como rota.
 */
import { AstroContentRepository } from '../adapters/content/astro-content-repository';
import type { Locale } from '../core/domain/locale';
import { fileKind, type StatusItem } from '../core/domain/workbench';
import type { BlogOptions } from '../core/services/blog';
import { otherLocale, rssHref, type PageRef } from '../core/services/routes';
import { loadWorkbench } from '../core/services/workbench';
import { GITHUB_URL, SITE_NAME } from '../site.config';
import { ui } from '../ui/i18n';

export const repo = new AstroContentRepository();

/**
 * Rascunhos só no servidor de desenvolvimento e no build dos testes e2e
 * (`BLOG_DRAFTS=1`, ver playwright.config.ts). O deploy não define essa variável.
 * O RSS nunca inclui rascunhos.
 */
export const blogOptions: BlogOptions = {
  includeDrafts: import.meta.env.DEV || process.env.BLOG_DRAFTS === '1',
};

/** `extraStatus` entra à direita, antes do tipo do arquivo (ex.: palavras e tempo de leitura). */
export async function shellProps(locale: Locale, ref: PageRef, extraStatus: StatusItem[] = []) {
  const wb = await loadWorkbench(repo, locale, ref, blogOptions);
  const t = ui[locale];
  const other = otherLocale(locale);
  const otherHref = wb.alternates.find((a) => a.locale === other)?.href;

  const left: StatusItem[] = [
    { label: 'main', icon: 'git-branch', href: GITHUB_URL, title: t.sourceCode },
    { label: t.location, icon: 'location' },
  ];
  const right: StatusItem[] = [
    ...extraStatus,
    { label: fileKind(wb.fileName) === 'json' ? 'JSON' : 'Markdown', title: t.fileType },
    {
      label: t.iconsCredit,
      href: 'https://github.com/microsoft/vscode-codicons',
      title: t.iconsCreditTitle,
    },
    // Fica por último: no celular, é o único item da direita que aparece.
    {
      label: ui[other].languageName,
      icon: 'globe',
      href: otherHref,
      hreflang: ui[other].htmlLang,
      title: ui[other].switchLanguage,
    },
  ];

  return {
    locale,
    siteName: SITE_NAME,
    githubUrl: GITHUB_URL,
    explorer: wb.explorer,
    tabs: wb.tabs,
    timeline: wb.timeline,
    breadcrumb: [SITE_NAME, ...wb.breadcrumb],
    alternates: wb.alternates,
    rss: rssHref(locale),
    status: { left, right },
    fileName: wb.fileName,
  };
}
