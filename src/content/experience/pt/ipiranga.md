---
role: Desenvolvedor Sênior · Backend
company: Ipiranga (Grupo Ultra)
employer: Compass UOL
employment: Tempo integral · alocação em consultoria
start: '2023-11'
end: '2024-12'
location: Brasil · Remoto
skills: [Python, FastAPI, SQLAlchemy, PostgreSQL, DDD, Docker, AWS EKS, RDS]
---

Desenvolvedor líder de uma API em Python/FastAPI, construída do zero, que automatiza a redistribuição mensal das bases de abastecimento dos clientes. A API recebe as recomendações de um otimizador da rede logística e as integra aos microsserviços do sistema comercial. Assim, os pedidos dos clientes CIF e FOB vão para as bases definidas pelo modelo.

- Construí o projeto desde a configuração inicial até as regras mais complexas: realocação de clientes CIF, ranking de bases FOB com consulta de preços e um índice de aderência ao plano.
- Estruturei o domínio com padrões de arquitetura: Repository, Unit of Work, Message Bus/Commands e identificação de agregados (DDD).
- Implementei controle de concorrência no PostgreSQL com locks de processo, para que as execuções disparadas pelo agendador rodem com segurança.
- Conteinerizei o serviço com Docker, publiquei no AWS EKS com RDS e adicionei observabilidade com logs estruturados (Fluent Bit).
- Escrevi a especificação técnica, o contrato OpenAPI e os diagramas ER e de sequência, e trabalhei com o time de negócio para refinar as regras.
