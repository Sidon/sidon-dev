---
title: Auditoria de ocupação de contêineres com LLM multimodal
experience: petrobras
order: 2
stack:
  [Python 3.14, FastAPI, LangChain, Azure OpenAI (visão), Microsoft Graph, SQLite, Jinja2, Pytest]
---

A cadeia logística que abastece as operações offshore envia materiais em contêineres. Havia sinais de que fornecedores enchiam os contêineres abaixo da capacidade para aumentar o número de viagens. O único controle eram as fotos tiradas no carregamento, que os auditores revisavam a olho.

Projetei e construí do zero, da arquitetura à produção, um serviço que automatiza essa revisão:

- Lê as fotos de pastas do SharePoint pelo Microsoft Graph (OAuth2 client credentials).
- Um LLM multimodal classifica cada imagem: ocupação estimada, confiança na estimativa, qualidade do empilhamento e evidências visuais.
- Saída estruturada validada por um schema Pydantic (structured output via tool calling), sem parsing manual de texto.
- Prompts versionados e cache de inferência indexado por arquivo, versão da foto e versão do prompt: fotos já analisadas não são reprocessadas, o que reduz o custo, e uma mudança de prompt força uma nova análise.
- Um dashboard web em FastAPI + Jinja2 para rodar auditorias por pasta e navegar por miniaturas, detalhes e status do cache.
- Regras de arquitetura documentadas para o time e para assistentes de código (camadas, YAGNI, docstrings), e 71 testes automatizados.
