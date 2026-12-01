import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Uma página de cada tipo, nos dois idiomas.
const pages = [
  '/',
  '/en',
  '/experiencia/petrobras',
  '/en/projects/llm-trade-audit',
  '/formacao',
  '/en/skills',
  '/blog',
  '/en/blog/vulnerwise-claude',
  '/blog/tags/seguranca',
  '/styleguide',
  '/nao-existe',
];

for (const path of pages) {
  test(`sem violações de acessibilidade (WCAG 2.2 AA): ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
