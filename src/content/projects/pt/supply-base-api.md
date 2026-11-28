---
title: API de redistribuição dinâmica de bases de abastecimento
experience: ipiranga
order: 1
stack: [Python, FastAPI, SQLAlchemy, PostgreSQL (RDS), Docker, AWS EKS]
---

Uma API em Python/FastAPI que automatiza a redistribuição mensal das bases de abastecimento dos clientes. Ela parte das recomendações de um otimizador da rede logística e se integra aos microsserviços do sistema comercial.

- Autor principal do repositório, da configuração inicial (seguindo o template corporativo) até as regras de negócio.
- Processamento das realocações CIF e do ranking de bases FOB, com consulta de preços, desagregação e agregação de dados e o índice de aderência ao plano.
- Domínio organizado com Repository, Unit of Work e Message Bus/Commands, com agregados identificados a partir do modelo de dados.
- Controle de concorrência com locks do PostgreSQL para execuções disparadas por um agendador (CronJob).
- Especificação técnica, contrato OpenAPI, diagramas ER e de sequência, e logs estruturados com Fluent Bit.
