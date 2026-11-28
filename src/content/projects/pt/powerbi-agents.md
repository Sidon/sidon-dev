---
title: Agentes de IA para consultas em linguagem natural a dashboards do Power BI
experience: petrobras
order: 4
stack: [Python, Flask, LangChain, Power BI REST/XMLA, DAX, Azure OpenAI]
---

Um módulo que construí do zero com agentes LangChain. Ele permite fazer perguntas em linguagem natural sobre dashboards do Power BI de gestão de contratos e de planejamento e acompanhamento de auditorias.

- Uma estratégia híbrida mantém alucinação e custo baixos. Cada pergunta passa primeiro por um roteamento semântico (embeddings + similaridade de cosseno) para um catálogo de consultas DAX pré-validadas. Só quando nada corresponde o LLM gera o DAX a partir do schema do dataset.
- O catálogo e as regras de roteamento são YAML declarativo, então novas consultas entram sem mudar código Python.
- As consultas rodam via REST ou XMLA. Os resultados são normalizados, o número de registros enviados ao LLM é limitado, e um modo de depuração mostra o DAX executado.
- Uma CLI espelha a API para operação e diagnóstico.
- Os agentes compartilham código auxiliar em vez de duplicá-lo.
