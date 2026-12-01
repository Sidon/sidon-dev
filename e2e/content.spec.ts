import { expect, test } from '@playwright/test';

test('a troca de idioma na status bar leva à página equivalente', async ({ page }) => {
  await page.goto('/experiencia/ipiranga');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.locator('footer a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en\/experience\/ipiranga$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Senior Developer · Backend');

  await page.locator('footer a[hreflang="pt-BR"]').click();
  await expect(page).toHaveURL(/\/experiencia\/ipiranga$/);
  await expect(page.locator('h1')).toHaveText('Desenvolvedor Sênior · Backend');
});

test('cada página declara as versões nos dois idiomas (hreflang)', async ({ page }) => {
  await page.goto('/en/projects/oidc-sso');
  const alternates = page.locator('link[rel="alternate"][hreflang]');
  await expect(alternates).toHaveCount(2);
  await expect(page.locator('link[hreflang="pt-BR"]')).toHaveAttribute(
    'href',
    'https://sidon.dev/projetos/oidc-sso',
  );
});

test('o projeto aponta para a experiência, e a experiência lista o projeto', async ({ page }) => {
  await page.goto('/projetos/supply-base-api');
  await page
    .locator('#conteudo')
    .getByRole('link', { name: /Ipiranga/ })
    .click();
  await expect(page).toHaveURL(/\/experiencia\/ipiranga$/);
  await expect(
    page.locator('#conteudo').getByRole('link', { name: /redistribuição dinâmica/ }),
  ).toBeVisible();
});

test('nenhum link interno está quebrado, nos dois idiomas', async ({ page, request, isMobile }) => {
  test.skip(isMobile, 'basta rodar uma vez');
  const seen = new Set<string>();
  const queue = ['/', '/en'];
  const broken: string[] = [];

  while (queue.length > 0) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);

    const response = await request.get(path);
    if (response.status() !== 200) {
      broken.push(`${path} → ${response.status()}`);
      continue;
    }
    // Feeds e outros arquivos que não são páginas: basta responder 200.
    if (!(response.headers()['content-type'] ?? '').includes('text/html')) continue;
    await page.goto(path);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
    for (const href of hrefs) {
      const [target, hash] = href.split('#');
      if (hash) {
        // Âncora: o alvo precisa existir na página de destino.
        if (target === '' || target === path) {
          if ((await page.locator(`[id="${hash}"]`).count()) === 0)
            broken.push(`${path} → #${hash}`);
        }
      }
      if (target && !seen.has(target)) queue.push(target);
    }
  }

  expect(broken).toEqual([]);
  // 2 idiomas × (sobre + 9 experiências + 6 projetos + formação + skills + blog) = 38.
  expect(seen.size).toBeGreaterThanOrEqual(38);
});

test('a troca de idioma na title bar aparece em desktop e celular', async ({ page }) => {
  await page.goto('/projetos/oidc-sso');
  const nav = page.getByRole('navigation', { name: 'Idioma' });
  await expect(nav).toBeVisible();
  await expect(nav.locator('[aria-current="true"]')).toHaveText('PT');
  await nav.getByRole('link', { name: 'EN' }).click();
  await expect(page).toHaveURL(/\/en\/projects\/oidc-sso$/);
  await expect(
    page.getByRole('navigation', { name: 'Language' }).locator('[aria-current="true"]'),
  ).toHaveText('EN');
});

test.describe('blog', () => {
  const post = '/blog/vulnerwise-claude';

  test('o índice lista o post e leva até ele', async ({ page }) => {
    await page.goto('/blog');
    await expect(page.locator('h1')).toHaveText('Blog');
    await page
      .getByRole('link', { name: /6 dias construindo o vulnerwise/ })
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`${post}$`));
  });

  test('o post aparece no Explorer em blog/<ano>/ e na Timeline', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no celular a sidebar fica fechada');
    await page.goto('/');
    const file = page
      .getByRole('navigation', { name: 'Arquivos do site' })
      .getByRole('link', { name: 'vulnerwise-claude.md' });
    await expect(file).toHaveAttribute('href', post);
    await expect(page.locator('.sidebar time').first()).toHaveAttribute(
      'datetime',
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  test('a página do post mostra breadcrumb, palavras e tempo de leitura', async ({ page }) => {
    await page.goto(post);
    await expect(page.getByRole('navigation', { name: 'Caminho do arquivo' })).toContainText(
      /blog.*\d{4}.*vulnerwise-claude\.md/,
    );
    const footer = page.locator('footer');
    await expect(footer).toContainText(/\d+ palavras/);
    await expect(footer).toContainText(/\d+ min de leitura/);
  });

  test('a troca de idioma no post leva ao post traduzido', async ({ page }) => {
    await page.goto(post);
    await page
      .getByRole('navigation', { name: 'Idioma' })
      .getByRole('link', { name: 'EN' })
      .click();
    await expect(page).toHaveURL(/\/en\/blog\/vulnerwise-claude$/);
    await expect(page.locator('h1')).toContainText('I wrote the rules');
  });

  test('a tag leva à lista de posts com ela', async ({ page }) => {
    await page.goto(post);
    await page.locator('article header').getByRole('link', { name: '#segurança' }).click();
    await expect(page).toHaveURL(/\/blog\/tags\/seguranca$/);
    await expect(page.getByRole('link', { name: /vulnerwise/ }).first()).toBeVisible();
  });

  test('o RSS de cada idioma traz o post publicado', async ({ request }) => {
    for (const [path, link] of [
      ['/rss.xml', 'https://sidon.dev/blog/vulnerwise-claude'],
      ['/en/rss.xml', 'https://sidon.dev/en/blog/vulnerwise-claude'],
    ]) {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const xml = await response.text();
      expect(xml).toContain('<rss version="2.0">');
      expect(xml).toContain(`<link>${link}</link>`);
    }
  });
});
