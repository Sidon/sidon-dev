import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

/**
 * Prova que a regra de dependência do eslint.config.js está ativa:
 * se alguém afrouxar a configuração, este teste falha.
 */
const eslint = new ESLint();

async function restrictedImports(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId === 'no-restricted-imports').map((m) => m.message);
}

describe('core', () => {
  const file = 'src/core/services/fixture.ts';

  it.each([
    "import { getCollection } from 'astro:content';",
    "import type { AstroGlobal } from 'astro';",
    "import { x } from '@astrojs/rss';",
    "import { repo } from '../../adapters/content/repo';",
    "import Shell from '../../ui/Shell.astro';",
  ])('bloqueia: %s', async (code) => {
    expect(await restrictedImports(file, code)).toHaveLength(1);
  });

  it('permite importar o próprio core', async () => {
    const code = "import { isLocale } from '../domain/locale';";
    expect(await restrictedImports(file, code)).toEqual([]);
  });
});

describe('ui', () => {
  const file = 'src/ui/components/fixture.ts';

  it('bloqueia importar adaptadores', async () => {
    const code = "import { repo } from '../../adapters/content/repo';";
    expect(await restrictedImports(file, code)).toHaveLength(1);
  });

  it('permite importar o core', async () => {
    const code = "import { isLocale } from '../../core/domain/locale';";
    expect(await restrictedImports(file, code)).toEqual([]);
  });
});
