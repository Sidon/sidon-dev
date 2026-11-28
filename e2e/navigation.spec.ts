import { expect, test, type Page } from '@playwright/test';

// Marca a janela; se a marca sumir, o navegador recarregou a página inteira.
async function markWindow(page: Page) {
  await page.evaluate(() => ((window as unknown as { __marca: boolean }).__marca = true));
}
async function sameWindow(page: Page) {
  return page.evaluate(() => (window as unknown as { __marca?: boolean }).__marca === true);
}

test('trocar de página pelas abas não recarrega o documento', async ({ page }) => {
  await page.goto('/');
  await markWindow(page);
  await page.locator('nav[aria-label="Arquivos abertos"] a', { hasText: 'styleguide.md' }).click();
  await expect(page).toHaveURL(/\/styleguide$/);
  await expect(page).toHaveTitle(/^styleguide\.md/);
  await expect(page.locator('nav[aria-label="Arquivos abertos"] [aria-current="page"]')).toHaveText(
    'styleguide.md',
  );
  expect(await sameWindow(page)).toBe(true);

  // O botão voltar também funciona sem recarregar.
  await page.goBack();
  await expect(page).toHaveTitle(/^sobre\.md/);
  expect(await sameWindow(page)).toBe(true);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile);

  test('pastas abertas ou fechadas continuam assim na próxima página', async ({ page }) => {
    await page.goto('/');
    const experiencia = page.locator('details[data-key="folder:/experiencia"]');
    const blog = page.locator('details[data-key="folder:/blog"]');
    await expect(experiencia).toHaveAttribute('open', '');
    await experiencia.locator('> summary').click();
    await blog.locator('> summary').click();

    await page.getByRole('link', { name: 'styleguide.md' }).first().click();
    await expect(page).toHaveTitle(/^styleguide\.md/);
    await expect(experiencia).not.toHaveAttribute('open');
    await expect(blog).toHaveAttribute('open', '');
  });

  test('a sidebar fechada continua fechada na próxima página', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Explorer' });
    await toggle.click();
    await page
      .locator('nav[aria-label="Arquivos abertos"] a', { hasText: 'styleguide.md' })
      .click();
    await expect(page).toHaveTitle(/^styleguide\.md/);
    await expect(page.getByRole('complementary', { name: 'Explorer' })).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // O botão continua funcionando depois da troca de página.
    await toggle.click();
    await expect(page.getByRole('complementary', { name: 'Explorer' })).toBeVisible();
  });
});

test.describe('celular', () => {
  test.skip(({ isMobile }) => !isMobile);

  test('escolher um arquivo no drawer navega e fecha o drawer', async ({ page }) => {
    await page.goto('/');
    await markWindow(page);
    const toggle = page.getByRole('button', { name: 'Explorer' });
    await toggle.click();
    await page.getByRole('link', { name: 'styleguide.md' }).first().click();
    await expect(page).toHaveTitle(/^styleguide\.md/);
    await expect(page.getByRole('complementary', { name: 'Explorer' })).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(await sameWindow(page)).toBe(true);
  });
});
