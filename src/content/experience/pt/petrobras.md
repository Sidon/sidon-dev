---
role: Desenvolvedor Sênior · Backend & IA
company: Petrobras
employer: Compass UOL
employment: Tempo integral · alocação em consultoria
start: '2025-01'
location: Brasil · Remoto
skills:
  [
    Python,
    FastAPI,
    Flask,
    LangChain,
    RAG,
    OpenSearch,
    Databricks,
    Visão computacional,
    OIDC/OAuth 2.0,
    Nginx,
    Docker,
    AWS,
    Pytest,
  ]
---

Meu cargo é desenvolvedor, e também atuo como referência técnica de arquitetura e boas práticas nos projetos de IA generativa da área de auditoria interna.

**Auditoria comercial com LLM:** a aplicação analisa grandes volumes de conversas comerciais e identifica ofertas e negócios fechados. Fui responsável pelo backend e pelo frontend (FastAPI + Jinja2) e levei o MVP à produção, com arquitetura em camadas, decisões documentadas e autenticação corporativa via OIDC (SSO).

**Auditoria de ocupação de contêineres com visão computacional:** construí do zero, do desenho à produção, um serviço que lê as fotos de carregamento no SharePoint e usa um LLM multimodal para estimar a ocupação de cada contêiner e apontar possível subutilização. Antes, os auditores conferiam essas fotos a olho.

**API de serviços do assistente corporativo de IA:** um código legado em Flask, sem testes. Entreguei módulos novos ao lado do legado sem quebrar nada em produção:

- Ingestão e busca híbrida (BM25 + k-NN + RRF) no OpenSearch para RAG, com dados do Databricks e filtros extraídos por LLM.
- Agentes de Power BI com roteamento semântico para consultas DAX validadas; o LLM entra só como alternativa.
- Uma integração com o SharePoint e um módulo compartilhado (LLM, autenticação, TLS, sanitização) que virou o padrão do projeto.

**Influência técnica:** liderei a adoção de testes automatizados e de um proxy reverso na borda das aplicações, hoje pedido para os outros projetos. Incentivo code review, código limpo e SOLID.
