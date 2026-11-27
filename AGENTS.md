# sidon-dev

Site pessoal e blog (Astro + TypeScript, hospedado na Cloudflare). O plano por etapas está em [docs/PLAN.md](docs/PLAN.md).

## Regras do projeto

- **Arquitetura hexagonal leve.** `src/core/` é TypeScript puro (domain, ports, services) e não importa `astro:*`, `@astrojs/*`, `adapters/` nem `ui/`. `src/ui/` não importa `adapters/` nem `pages/`. As rotas em `src/pages/` ligam os adaptadores ao core. A regra é imposta pelo `eslint.config.js` e verificada por `tests/architecture/boundaries.test.ts`.
- **Testes** ficam em `tests/`, espelhando `src/`. O core é testado com Vitest, sem subir o Astro.
- **Gate de cada etapa**, tudo verde: `pnpm check` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `pnpm build`.
- **`ltd_/`** guarda arquivos locais que não são versionados (rascunhos, notas, capturas). Nunca commitar.
- **Sem nomes internos** de projetos, sistemas ou ferramentas de clientes no conteúdo do site.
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
