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
  const alternates = page.locator('link[rel="alternate"]');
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
  // 2 idiomas × (sobre + 9 experiências + 6 projetos + formação + skills) = 36.
  expect(seen.size).toBeGreaterThanOrEqual(36);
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
