import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Regra de dependência da arquitetura hexagonal (ver docs/PLAN.md, seção "Arquitetura").
 * O core é TypeScript puro: não conhece o Astro nem as camadas externas.
 */
const coreBoundary = {
  files: ['src/core/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^(astro(:|/|$)|@astrojs/)',
            message: 'O core não pode depender do Astro. Defina uma porta em core/ports.',
          },
          {
            regex: '(^|/)(adapters|ui|pages|layouts|components)(/|$)',
            message: 'O core não pode importar camadas externas (adapters, ui, pages).',
          },
        ],
      },
    ],
  },
};

/** A UI recebe dados prontos do core; quem liga adaptadores são as rotas em src/pages. */
const uiBoundary = {
  files: ['src/ui/**/*.{ts,tsx,astro}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '(^|/)(adapters|pages)(/|$)',
            message: 'A UI não importa adaptadores nem rotas; receba os dados por props.',
          },
        ],
      },
    ],
  },
};

export default [
  { ignores: ['dist/', '.astro/', '.wrangler/', 'node_modules/', 'ltd_/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  coreBoundary,
  uiBoundary,
];
