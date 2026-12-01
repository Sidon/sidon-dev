# Template de post

Copie o bloco abaixo para `src/content/blog/pt/<slug>.md` e, se houver tradução,
para `src/content/blog/en/<slug>.md` com o **mesmo slug**. O slug vira a URL
(`/blog/<slug>` e `/en/blog/<slug>`) e o nome do arquivo no Explorer
(`blog/<ano>/<slug>.md`).

Use `.mdx` no lugar de `.md` quando o post precisar de componentes.

````markdown
---
title: 'Título do post'
description: 'Uma ou duas frases: aparece na listagem, no RSS e nas metatags.'
pubDate: 'AAAA-MM-DD'
# updatedDate: 'AAAA-MM-DD'
tags: [ia-aplicada, python]
# Rascunho: aparece em `pnpm dev` com o aviso "Rascunho" e nunca no build de produção.
draft: true
---

Primeiro parágrafo.

## Uma seção

Os títulos `##` e `###` entram no painel Outline.

```python
print('blocos de código têm realce e botão de copiar')
```

```mermaid
flowchart LR
  rascunho --> revisão --> publicado
```
````

## Regras

- Datas entre aspas, no formato `AAAA-MM-DD`. Quando o post existe nos dois idiomas, o
  `pubDate` é o mesmo nos dois (`tests/content/parity.test.ts` confere).
- As tags são traduzidas (`ia-aplicada` / `applied-ai`); cada uma ganha uma página em
  `/blog/tags/<tag>`.
- Um post sem tradução também funciona: a troca de idioma leva ao índice do blog do outro
  idioma.
- Para publicar: `draft: false`, a data certa em `pubDate`, commit e push. O deploy da
  Cloudflare atualiza a listagem, o Explorer, a Timeline e o RSS (`/rss.xml` e `/en/rss.xml`).
