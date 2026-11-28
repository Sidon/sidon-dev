import { expect, test } from '@playwright/test';

test('o link "pular para o conteúdo" é o primeiro foco e leva ao conteúdo', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#conteudo')).toBeFocused();
});

test('o texto depois de um link na mesma expressão mantém o espaço', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#conteudo')).toContainText(
    'Rause Informática: Engenheiro de Software',
  );
});

test('a página atual fica marcada no Explorer e nas abas', async ({ page }) => {
  await page.goto('/experiencia/petrobras');
  // Localizadores por CSS: no celular a sidebar começa fechada (escondida).
  const explorer = page.locator('nav[aria-label="Arquivos do site"] [aria-current="page"]');
  const tabs = page.locator('nav[aria-label="Arquivos abertos"] [aria-current="page"]');
  await expect(explorer).toHaveText('petrobras.md');
  await expect(tabs).toHaveText('petrobras.md');
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile);

  test('a sidebar começa aberta e o botão do Explorer a fecha', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.getByRole('complementary', { name: 'Explorer' });
    const toggle = page.getByRole('button', { name: 'Explorer' });
    await expect(sidebar).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.click();
    await expect(sidebar).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('celular', () => {
  test.skip(({ isMobile }) => !isMobile);

  test('a sidebar vira drawer: começa fechada, abre pelo botão e fecha com Esc', async ({
    page,
  }) => {
    await page.goto('/');
    const sidebar = page.getByRole('complementary', { name: 'Explorer' });
    const toggle = page.getByRole('button', { name: 'Explorer' });
    await expect(sidebar).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(sidebar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sidebar).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('o conteúdo não tem rolagem horizontal', async ({ page }) => {
    await page.goto('/formacao');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
