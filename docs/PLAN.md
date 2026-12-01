# sidon-dev: plano de execução

Status: rascunho · Última atualização: 2026-11-27

Site pessoal com currículo e blog, com visual inspirado no VS Code (tema High Contrast Dark). Este arquivo define **o que** será feito, **em que ordem** e **como saber que cada etapa terminou**.

## Decisões já tomadas

| Tema                | Decisão                                            | Motivo                                                                                                               |
| ------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Framework           | Astro (saída estática), TypeScript strict          | Conteúdo em Markdown, zero JS por padrão, Content Collections tipadas                                                |
| Interatividade      | Ilhas pequenas (JS puro ou Preact) só onde precisa | Abas, Explorer, Command Palette, busca                                                                               |
| Estilo              | CSS puro com variáveis (design tokens)             | O tema HC cabe em poucos tokens; controle total de bordas e foco                                                     |
| Ícones              | `@vscode/codicons` (MIT)                           | Mesmo vocabulário visual do VS Code                                                                                  |
| Código              | Shiki (nativo do Astro)                            | Realce de sintaxe no build                                                                                           |
| Busca               | Pagefind                                           | Estática, roda no navegador, sem custo                                                                               |
| Hospedagem          | Cloudflare (Workers com static assets)             | Banda ilimitada no plano gratuito, uso comercial permitido, domínio a preço de custo, base para o chat RAG da fase 2 |
| Publicação de posts | Arquivo `.md` no repositório + `git push`          | Sem banco de dados e sem CMS; escrever no próprio VS Code                                                            |
| Idiomas             | PT e EN                                            | Currículo já existe nas duas línguas; tradução de posts é opcional                                                   |
| Arquitetura         | Hexagonal leve (ver seção abaixo)                  | Regras de conteúdo testáveis sem o Astro; base pronta para o backend da fase 2                                       |

## Arquitetura

O site é, na maior parte, conteúdo estático, então a arquitetura hexagonal entra **na medida em que há regra para isolar**: sem container de DI e sem uma classe de caso de uso por página.

```
src/
├── core/                  # TypeScript puro: não importa nada de astro:*, nem de adapters/ ou ui/
│   ├── domain/            # Tipos e invariantes: Post, Experience, Project, Locale, Tag
│   ├── ports/             # Interfaces: ContentRepository (e, na fase 2, VectorStore, LlmClient)
│   └── services/          # Regras: publicados vs. rascunhos, ordenação, tempo de leitura,
│                          #   árvore do Explorer, posts relacionados, página equivalente em outro idioma
├── adapters/
│   └── content/           # AstroContentRepository (usa astro:content)
│                          # InMemoryContentRepository (usado nos testes)
├── ui/                    # Adaptadores de entrada: layouts, componentes, ilhas interativas
├── pages/                 # Rotas do Astro = composition root: instanciam o adapter e chamam o core
└── content/               # Arquivos .md (exigência do Astro)
```

Regras:

- A dependência aponta sempre para dentro: `pages` → `ui` / `adapters` → `core`. O `core` não conhece ninguém.
- A regra é garantida por lint (`eslint-plugin-boundaries` ou `no-restricted-imports`), não só por convenção.
- Tudo em `core/` é testado com Vitest usando o `InMemoryContentRepository`, sem subir o Astro.
- Componentes de UI não aplicam regra de negócio: recebem dados prontos do core.
- Na fase 2 (chat RAG), o Worker segue o mesmo desenho, com portas `VectorStore`, `Embeddings` e `LlmClient` e adaptadores para Vectorize, Workers AI ou API externa.

## Regras de trabalho

- Uma etapa por vez. Cada etapa é mostrada, aprovada e commitada separadamente.
- Toda etapa termina com o mesmo gate, tudo verde:
  `pnpm astro check` · `pnpm lint` · `pnpm test` · `pnpm build` · preview publicado e revisado.
- Visual inspirado no VS Code, sem usar logo, nome ou marca da Microsoft.
- Nenhum nome interno de projeto, sistema ou ferramenta de cliente aparece no site (mesma regra do currículo).
- Acessibilidade não é etapa final: contraste, foco visível e navegação por teclado valem desde a etapa 2.

## Onde estamos

| Etapa                                 | Estado                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| 0. Decisões e preparação              | Em andamento: faltam foto e links, ideias de posts e divergências do currículo |
| 1. Fundação e deploy                  | Concluída                                                                      |
| 2. Design system e shell da IDE       | Concluída                                                                      |
| 3. Conteúdo do currículo              | Em andamento: falta o PDF; texto em PT precisa de revisão                      |
| 4. Blog                               | Concluída                                                                      |
| 5. Interatividade de IDE              | Pendente                                                                       |
| 6. SEO e compartilhamento             | Pendente                                                                       |
| 7. Qualidade e testes                 | Pendente                                                                       |
| 8. Lançamento                         | Em andamento: domínio no ar; faltam Netlify, analytics e divulgação            |
| 9. Fase 2: chat RAG sobre o currículo | Futuro                                                                         |

---

## Etapa 0: decisões e preparação

**Objetivo:** fechar o que bloqueia as próximas etapas.

- [x] Domínio: `sidon.dev` (já existe; registro na Squarespace, DNS e site atual na Netlify). O conteúdo atual será descartado
- [x] Repositório no GitHub: [Sidon/sidon-dev](https://github.com/Sidon/sidon-dev), público
- [x] Idioma padrão do site e estratégia de URL: PT em `/`, EN em `/en`
- [ ] Revisar o conteúdo do currículo (pendências anotadas em `ltd_/notas.md`)
- [ ] Foto de perfil e links públicos (LinkedIn, GitHub, e-mail de contato público)
- [ ] Definir 2 ou 3 ideias de primeiros posts

**Pronto quando:** todas as caixas acima marcadas.

## Etapa 1: fundação e deploy

**Objetivo:** projeto vazio, mas publicado e com CI desde o primeiro dia.

- [x] `git init`, `.gitignore`, `README.md`
- [x] Projeto Astro com TypeScript strict, gerenciador `pnpm`, versão de Node fixada (`.nvmrc` / `engines`)
- [x] ESLint + Prettier (com plugin do Astro)
- [x] Estrutura de pastas da seção "Arquitetura" (`core/`, `adapters/`, `ui/`)
- [x] Regra de lint que impede `core/` de importar `astro:*`, `adapters/` ou `ui/`, com um teste provando que ela falha
- [x] Vitest configurado para o `core/` e um teste trivial
- [x] GitHub Actions: `astro check`, lint, testes e build em cada push e PR
- [x] Deploy na Cloudflare conectado ao GitHub: produção na `main`, preview por branch/PR
- [x] Página "hello world" acessível na URL da Cloudflare: https://sidon-dev.sidoncd.workers.dev

### Migração do DNS para a Cloudflare (sem tirar o site atual do ar)

O `sidon.dev` hoje usa os nameservers da Netlify (NS1). O site novo fica na URL `*.workers.dev` durante o desenvolvimento, e o domínio só troca de site no lançamento (etapa 8).

- [x] Backup do site atual: o código-fonte (Hugo) está no repositório `scommandline/cl-docsy`, commit `0262227` (o mesmo publicado na Netlify); cópia local em `ltd_/site-antigo/`
- [x] Criar a zona `sidon.dev` na Cloudflare (plano Free), com os registros recomendados pela Netlify para DNS externo e sem proxy: `sidon.dev` A `75.2.60.5` e `www` CNAME `sidondev.netlify.app`. Nameservers atribuídos: `hunts.ns.cloudflare.com` e `millie.ns.cloudflare.com`
- [x] Na Squarespace, trocar os nameservers para os da Cloudflare (2026-11-27)
- [x] Confirmar a propagação (`dig NS sidon.dev`) e que o site antigo continua respondendo com HTTPS
- [x] Remover a zona DNS do `sidon.dev` na Netlify (o site antigo continua lá até a etapa 8)
- [x] ~~Transferir o registro para o Cloudflare Registrar~~: descartado. A renovação na Squarespace sai por R$ 50/ano (próxima em 25/06/2027), mais barata que os cerca de US$ 12,20 da Cloudflare cobrados em dólar, com IOF. Rever se o preço da Squarespace subir

**Pronto quando:** um push na `main` publica o site automaticamente na URL `*.workers.dev`, o CI está verde e o DNS do `sidon.dev` já é servido pela Cloudflare.

## Etapa 2: design system e shell da IDE

**Objetivo:** o "esqueleto" visual do VS Code HC, ainda com conteúdo fictício.

- [x] Tokens em CSS: cores HC (fundo `#000`, borda `#6FC3DF`, ativo/foco `#F38518`, link `#21A6FF`, texto `#FFF`), tipografia, espaçamentos
- [x] Fontes: pilhas do sistema (Cascadia Code / JetBrains Mono quando instaladas, senão a monoespaçada do sistema; sans-serif do sistema). Sem download de fontes por enquanto
- [x] Layout base com as regiões:
  - Barra de título (nome do site, busca)
  - Activity bar (Explorer, Busca, Blog, Contato)
  - Sidebar (Explorer + painéis "Outline" e "Timeline")
  - Barra de abas + breadcrumb
  - Área do editor
  - Status bar
- [x] Responsivo: em telas pequenas, activity bar vai para baixo e sidebar vira drawer
- [x] Foco visível em todos os elementos interativos, link "pular para o conteúdo"
- [x] Página de estilo interna (`/styleguide`, com `noindex`) para revisar os componentes

**Pronto quando:** o shell funciona em desktop e celular, navegável só por teclado, e passa no axe sem erros.

Testes de navegador (Playwright + axe, WCAG 2.2 AA) já entram aqui, em `e2e/`, e rodam no CI.

## Etapa 3: conteúdo do currículo

**Objetivo:** o currículo inteiro dentro do site, em PT e EN.

- [x] Tipos de domínio em `core/domain` e a porta `ContentRepository` em `core/ports`
- [x] Content Collections com schema Zod: `profile`, `experience`, `projects`, `education`, `certifications`, `publications`
- [x] `AstroContentRepository` (mapeia as coleções para os tipos de domínio) e `InMemoryContentRepository` (testes)
- [x] Migrar o conteúdo de `ltd_/curriculo_linkedin_sidon_duarte_en.md` para arquivos separados; a versão PT foi traduzida do inglês e precisa de revisão
- [x] Páginas: `sobre.md` (home), `experiencia/<empresa>`, `projetos/<projeto>`, `formacao`, `skills` (renderizado como `skills.json`), geradas por uma rota curinga a partir do serviço de rotas do core
- [x] Explorer gerado por um serviço do `core` a partir do repositório (não escrito à mão), com testes
- [x] Troca de idioma na status bar, mantendo a página equivalente; `hreflang` no `<head>`
- [ ] Botão para baixar o currículo em PDF. **Pendente, decisão do Sidon.** Gerar no build da Cloudflare não é viável (não há navegador lá). Opções:
  - página de impressão com estilo próprio e botão "Salvar como PDF" (sempre atualizada; recomendada)
  - PDF gerado localmente com Playwright e versionado em `public/` (arquivo pronto, mas pode ficar desatualizado)

URLs: português na raiz (`/`, `/experiencia/petrobras`) e inglês em `/en` (`/en/experience/petrobras`). O mesmo slug nos dois idiomas.

**Pronto quando:** todo o conteúdo do currículo está navegável nos dois idiomas, sem link quebrado (verificado por um teste e2e que percorre todos os links internos).

## Etapa 4: blog

**Objetivo:** publicar um artigo é criar um `.md` e dar push.

- [x] Coleção `blog` com schema: `title`, `description`, `pubDate`, `updatedDate?`, `tags`, `draft`. O idioma vem da pasta (`blog/<idioma>/<slug>.md`) e a tradução é o mesmo slug no outro idioma, como nas outras coleções
- [x] Serviços no `core`, com testes: filtro de rascunhos, ordenação, agrupamento por tag e por ano, tempo de leitura, posts relacionados
- [x] Rascunhos (`draft: true`) aparecem em dev e nunca em produção (o build dos testes e2e também os inclui, com `BLOG_DRAFTS=1`)
- [x] Listagem do blog (mais recentes primeiro), página do post, páginas por tag
- [x] Tempo de leitura e contagem de palavras exibidos na status bar
- [x] Explorer mostra `blog/<ano>/<post>.md`; painel "Timeline" mostra os últimos posts
- [x] Realce de código com tema HC e botão de copiar
- [x] Suporte a MDX e diagramas Mermaid (renderizados no navegador, só nas páginas que têm diagrama)
- [x] RSS (`/rss.xml`) por idioma
- [x] Template de post (`docs/post-template.md`) e um post de exemplo (o do vulnerwise)
- [x] Primeiro post publicado em 2026-12-01

**Pronto quando:** um post novo criado a partir do template aparece na listagem, no RSS e no Explorer após o deploy.

## Etapa 5: interatividade de IDE

**Objetivo:** o site se comporta como uma IDE, sem prejudicar quem só quer ler.

- [ ] Árvore do Explorer com pastas que abrem e fecham (estado salvo em `localStorage`)
- [ ] Abas: abrir, fechar e trocar; cada aba é uma URL real (funciona sem JS)
- [ ] Alternar entre "Preview" (renderizado) e "Source" (Markdown cru com realce)
- [ ] Command Palette (`Ctrl+P` / `Ctrl+K`) para pular para qualquer página ou post
- [ ] Busca com Pagefind no painel de busca da activity bar
- [ ] Atalhos documentados em um painel de ajuda (`?`)

**Pronto quando:** o site é usável de ponta a ponta só pelo teclado e continua funcionando com JS desativado (navegação por links).

## Etapa 6: SEO e compartilhamento

**Objetivo:** o site aparece bem no Google e no LinkedIn.

- [ ] Metatags por página (título, descrição, canonical)
- [ ] `hreflang` entre as versões PT e EN
- [ ] Sitemap (`@astrojs/sitemap`) e `robots.txt`
- [ ] OG images geradas por post (satori) no visual HC
- [ ] Dados estruturados: `Person` na home, `BlogPosting` nos posts
- [ ] Página 404 no estilo "file not found"

**Pronto quando:** o preview do link no LinkedIn mostra a imagem e o texto corretos, e o validador de dados estruturados não aponta erros.

## Etapa 7: qualidade e testes

**Objetivo:** garantir que o site continue bom a cada post novo.

- [ ] Playwright: testes de fumaça (home, um post, troca de idioma, Command Palette, busca)
- [ ] axe-core nos testes do Playwright (acessibilidade)
- [ ] Verificador de links quebrados no CI
- [ ] Lighthouse CI com metas: Performance ≥ 95, Acessibilidade = 100, SEO = 100
- [ ] Teste que garante que nenhum post com `draft: true` vai para o build de produção

**Pronto quando:** todos os checks rodam no CI e bloqueiam o merge quando falham.

## Etapa 8: lançamento

**Objetivo:** site no ar no domínio definitivo.

- [x] Ligar `sidon.dev` ao Worker como custom domain, com redirecionamento 301 de `www` para o domínio raiz, HTTPS ativo (feito em 2026-12-01, antecipado da etapa 8; os domínios e a Redirect Rule ficam no painel da Cloudflare)
- [ ] Apagar o site antigo na Netlify depois de confirmar que o novo está no ar
- [ ] (Opcional) Cloudflare Email Routing para um endereço público de contato `@sidon.dev` redirecionado ao seu e-mail
- [ ] Cloudflare Web Analytics (sem cookies, sem banner de consentimento)
- [ ] Comentários com Giscus (opcional)
- [x] Primeiro post publicado (2026-12-01)
- [ ] Link do site no LinkedIn, no GitHub e na assinatura de e-mail
- [ ] Post de lançamento no LinkedIn com link para o site

**Pronto quando:** o site está no domínio final e o primeiro post foi divulgado.

## Etapa 9 (futuro): chat RAG sobre o currículo

**Objetivo:** um painel "Ask about Sidon" no lado direito, como o painel de chat do VS Code, que responde perguntas sobre a carreira e os posts.

- Ingestão do currículo e dos posts em um índice vetorial (Cloudflare Vectorize)
- Worker em arquitetura hexagonal: portas `VectorStore`, `Embeddings` e `LlmClient`; adaptadores para Vectorize, Workers AI ou API externa; trocar de provedor de LLM não mexe no core
- Respostas com citação da página de origem
- Limite de uso por IP e de custo mensal
- Avaliar antes de começar: custo, moderação e privacidade

Esta etapa só começa depois do lançamento e é tratada em um plano próprio.

---

## Riscos e cuidados

- **Excesso de "IDE":** a metáfora não pode atrapalhar quem só quer ler o currículo. Toda página precisa funcionar como página normal.
- **Mobile:** recrutadores abrem muito pelo celular. O layout de 3 colunas não pode ser imposto em telas pequenas.
- **Constância do blog:** o fluxo de publicação precisa ser simples (template + push) para não virar barreira.
- **Marca:** inspiração visual, sem copiar logo ou identidade da Microsoft.
