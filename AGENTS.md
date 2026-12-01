# sidon-dev

Site pessoal e blog (Astro + TypeScript, hospedado na Cloudflare). O plano por etapas está em [docs/PLAN.md](docs/PLAN.md).

## Regras do projeto

- **Arquitetura hexagonal leve.** `src/core/` é TypeScript puro (domain, ports, services) e não importa `astro:*`, `@astrojs/*`, `adapters/` nem `ui/`. `src/ui/` não importa `adapters/` nem `pages/`. As rotas em `src/pages/` ligam os adaptadores ao core. A regra é imposta pelo `eslint.config.js` e verificada por `tests/architecture/boundaries.test.ts`.
- **Testes** unitários ficam em `tests/`, espelhando `src/`; o core é testado com Vitest, sem subir o Astro. Testes de navegador (acessibilidade e comportamento do shell) ficam em `e2e/`.
- **Conteúdo:** `src/content/<coleção>/<idioma>/<slug>.md` (schema em `src/content.config.ts`). Uma entrada nova precisa existir em `pt/` e `en/` com o mesmo slug; `tests/content/parity.test.ts` confere. Datas no frontmatter entre aspas (`'2025-01'`).
- **Blog:** posts em `src/content/blog/<idioma>/<slug>.md(x)`, a partir de `docs/post-template.md`. Rascunhos (`draft: true`) aparecem em `pnpm dev` e no build dos testes e2e (`BLOG_DRAFTS=1`), nunca no deploy nem no RSS. Regras do blog em `src/core/services/blog.ts`.
- **Idiomas e rotas:** PT na raiz, EN em `/en`. URLs, nomes de arquivo do Explorer e página equivalente vêm de `src/core/services/routes.ts`; todas as páginas do currículo saem de `src/pages/[...path].astro`. Textos fixos da interface ficam em `src/ui/i18n.ts`.
- **UI:** componentes em `src/ui/components`, views das páginas em `src/ui/views`, layout do workbench em `src/ui/layouts/IdeShell.astro`, tokens em `src/ui/styles/tokens.css`. Revisão visual em `/styleguide` (noindex).
- **Ícones:** Codicons (© Microsoft, CC BY 4.0), via `src/ui/components/Icon.astro`. A atribuição aparece na status bar e no README.
- **Gate de cada etapa**, tudo verde: `pnpm check` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `pnpm build` · `pnpm test:e2e` (Playwright + axe, desktop e celular).
- **`ltd_/`** guarda arquivos locais que não são versionados (rascunhos, notas, capturas). Nunca commitar.
- **Sem nomes internos** de projetos, sistemas ou ferramentas de clientes no conteúdo do site.
- **Espaço antes de elemento em nova linha:** o compilador do Astro 7 remove o espaço entre um texto e um elemento inline que começa na linha seguinte (`no\n<a>` vira `no<a>`). Termine a linha com `{' '}`.
- **Compilador do Astro em WebAssembly:** o binário nativo exige AVX2 e trava na máquina de desenvolvimento. Ver `pnpm-workspace.yaml`; não remover essa configuração.

## Desenvolvimento

Node 24 (`.nvmrc`) e pnpm. Para subir o servidor de desenvolvimento em segundo plano:

```
pnpm astro dev --background
```

Gerencie com `pnpm astro dev stop`, `pnpm astro dev status` e `pnpm astro dev logs`.

## Documentação do Astro

Documentação completa: https://docs.astro.build

- [Rotas, páginas dinâmicas e middleware](https://docs.astro.build/en/guides/routing/)
- [Componentes Astro](https://docs.astro.build/en/basics/astro-components/)
- [Componentes de frameworks (Preact etc.)](https://docs.astro.build/en/guides/framework-components/)
- [Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Estilos](https://docs.astro.build/en/guides/styling/)
- [Internacionalização](https://docs.astro.build/en/guides/internationalization/)
