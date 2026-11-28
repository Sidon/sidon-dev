---
title: 'Plataforma de auditoria comercial com LLM: do MVP à produção'
experience: petrobras
order: 1
stack: [Python 3.14, FastAPI, Jinja2, Polars, LLM via LiteLLM, DocumentDB, Nginx, AWS ECS]
---

Aplicação web para a auditoria interna. O auditor envia um histórico de conversas comerciais (dezenas de milhares de mensagens por análise). O sistema remove o ruído e usa um LLM para identificar e classificar ofertas e negócios fechados. Depois gera um dashboard e um resumo consolidado por contraparte.

Fui responsável pelo backend e pelo frontend. Liderei a passagem de um MVP (um notebook, Pandas e um frontend protótipo que nunca foi pensado para produção) para um código de produção:

- Arquitetura em camadas (web → services → domain ← infra), com injeção de dependência via Protocol, src layout e uv.
- Frontend renderizado no servidor com FastAPI + Jinja2, sem Node.js nem etapa de build: upload, dashboard com métricas e filtros, histórico de execuções, comparação lado a lado de execuções e gestão de prompts.
- Decisões registradas com alternativas e trade-offs: Polars em vez de Pandas, renderização no servidor com Jinja2 em vez de um segundo repositório de SPA, e Nginx + Uvicorn num único contêiner, com um item de dívida registrado para migrar para sidecar.
- Chamadas paralelas ao LLM com retry/backoff, e uma análise documentada da latência e dos limites de taxa do gateway de LLM.
- Persistência em DocumentDB com degradação graciosa, versionamento imutável de prompts e comparação lado a lado de execuções.
- Uma invariante de privacidade (o conteúdo das mensagens nunca é persistido) garantida por um teste automatizado.
- Mais de 250 testes automatizados, um registro central de dívida técnica e um guia de conceitos de arquitetura para o time.
