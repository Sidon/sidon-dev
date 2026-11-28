---
title: Serviço de ingestão e busca híbrida para RAG (OpenSearch + Databricks)
experience: petrobras
order: 3
stack: [Python, Flask, OpenSearch, Databricks, Azure OpenAI (embeddings), LangChain, Pytest]
---

Um serviço que construí do zero dentro de uma API legada em Flask. Ele oferece ingestão e busca semântica para todos os módulos da plataforma do assistente corporativo de IA.

- Levei um protótipo em notebook para produção. O protótipo buscava dados corporativos no Databricks (SQL Warehouse), gerava embeddings e os indexava no OpenSearch. Antes de construir o serviço, propus e documentei uma arquitetura reaproveitável para conexões, embeddings e busca.
- Ingere documentos não estruturados (páginas/chunks e PDF) e dados estruturados, com um schema declarativo que gera o mapeamento do índice dinamicamente.
- Busca híbrida BM25 + k-NN com fusão RRF (Search Pipeline) e deduplicação dos resultados.
- Busca em linguagem natural: o LLM extrai filtros da pergunta, a partir de um schema permitido, e os traduz em cláusulas de pré-filtro do OpenSearch.
- Diagnostiquei um problema de recall (o conjunto de candidatos do k-NN estava preso ao tamanho do resultado) e documentei o plano de correção.
- Foi o primeiro módulo do repositório com testes automatizados, incluindo testes de segurança da API.
