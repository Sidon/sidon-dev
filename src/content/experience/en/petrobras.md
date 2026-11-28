---
role: Senior Developer · Backend & AI
company: Petrobras
employer: Compass UOL
employment: Full-time · consulting engagement
start: '2025-01'
location: Brazil · Remote
skills:
  [
    Python,
    FastAPI,
    Flask,
    LangChain,
    RAG,
    OpenSearch,
    Databricks,
    Computer Vision,
    OIDC/OAuth 2.0,
    Nginx,
    Docker,
    AWS,
    Pytest,
  ]
---

My title is developer, and I also act as the technical reference for architecture and best practices on generative AI projects for the internal audit area.

**LLM-powered trade audit:** the application analyzes large volumes of commercial conversations and identifies offers and closed deals. I owned both the backend and the frontend (FastAPI + Jinja2) and took the MVP to production, with a layered architecture, documented decisions and corporate authentication via OIDC (SSO).

**Container occupancy audit with computer vision:** I built from scratch, from design to production, a service that reads loading photos from SharePoint and uses a multimodal LLM to estimate each container's occupancy and flag possible underuse. Before, auditors checked these photos by eye.

**Services API for the corporate AI assistant:** a legacy Flask codebase with no tests. I delivered new modules alongside the legacy code without breaking anything in production:

- Ingestion and hybrid search (BM25 + k-NN + RRF) on OpenSearch for RAG, with Databricks data and LLM-extracted filters.
- Power BI agents with semantic routing to validated DAX queries; the LLM is used only as a fallback.
- A SharePoint integration and a shared module (LLM, authentication, TLS, sanitization) that became the project standard.

**Technical influence:** I led the adoption of automated testing and of a reverse proxy at the application edge, now requested for the other projects. I promote code reviews, clean code and SOLID.
