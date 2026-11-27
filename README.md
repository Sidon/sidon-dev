# sidon-dev

Site pessoal com currículo e blog, com visual inspirado no VS Code (tema High Contrast Dark).

Stack: Astro + TypeScript, hospedado na Cloudflare. Arquitetura hexagonal leve.

O plano de execução, por etapas, está em [docs/PLAN.md](docs/PLAN.md).

## Rodando localmente

Requer Node 24 (veja `.nvmrc`) e pnpm.

```sh
pnpm install
pnpm dev          # servidor de desenvolvimento
pnpm test         # testes unitários (Vitest)
pnpm test:e2e     # testes de navegador e acessibilidade (Playwright + axe)
pnpm build        # gera o site em dist/
```

Antes de cada commit, o gate precisa estar verde:

```sh
pnpm check && pnpm lint && pnpm format:check && pnpm test && pnpm build && pnpm test:e2e
```

## Créditos

Ícones: [Codicons](https://github.com/microsoft/vscode-codicons), © Microsoft, licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
