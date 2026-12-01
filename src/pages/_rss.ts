/** Feed RSS de um idioma: só posts publicados, nunca rascunhos. */
import rss from '@astrojs/rss';

import type { Locale } from '../core/domain/locale';
import { visiblePosts } from '../core/services/blog';
import { hrefFor } from '../core/services/routes';
import { postRef } from '../core/services/workbench';
import { SITE_NAME } from '../site.config';
import { ui } from '../ui/i18n';
import { repo } from './_shell';

export async function rssResponse(locale: Locale, site: URL | undefined) {
  if (!site) throw new Error('Defina `site` no astro.config.mjs para gerar o RSS.');
  const t = ui[locale];
  const posts = visiblePosts(await repo.posts(locale), { includeDrafts: false });
  return rss({
    title: `${SITE_NAME} · ${t.blog}`,
    description: t.blogDescription,
    site,
    // As URLs do site não têm barra final (trailingSlash: 'never').
    trailingSlash: false,
    customData: `<language>${t.htmlLang}</language>`,
    items: posts.map((post) => ({
      title: post.title,
      description: post.description,
      pubDate: new Date(`${post.pubDate}T12:00:00Z`),
      link: hrefFor(locale, postRef(post)),
      categories: post.tags,
    })),
  });
}
