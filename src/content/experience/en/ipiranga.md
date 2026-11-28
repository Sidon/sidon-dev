---
role: Senior Developer · Backend
company: Ipiranga (Grupo Ultra)
employer: Compass UOL
employment: Full-time · consulting engagement
start: '2023-11'
end: '2024-12'
location: Brazil · Remote
skills: [Python, FastAPI, SQLAlchemy, PostgreSQL, DDD, Docker, AWS EKS, RDS]
---

Lead developer of a Python/FastAPI API, built from scratch, that automates the monthly reassignment of customers' supply bases. The API takes the recommendations of a logistics network optimizer and integrates them with the commercial system's microservices. That sends CIF and FOB customer orders to the bases defined by the model.

- I built the project from the initial setup through the most complex rules: CIF customer reallocation, FOB base ranking with price lookups, and an adherence index for the plan.
- I structured the domain with architecture patterns: Repository, Unit of Work, Message Bus/Commands and aggregate identification (DDD).
- I implemented concurrency control in PostgreSQL with process locks, so runs triggered by the scheduler execute safely.
- I containerized the service with Docker, deployed it to AWS EKS with RDS, and added observability through structured logs (Fluent Bit).
- I wrote the technical specification, the OpenAPI contract and the ER and sequence diagrams, and worked with the business team to refine the rules.
