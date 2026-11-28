---
title: Autenticação corporativa OIDC/SSO desacoplada e reaproveitável
experience: petrobras
order: 5
stack: [Python, ASGI, OpenID Connect, OAuth 2.0]
---

Escrevi a história técnica (critérios de aceite, DoR e DoD) e implementei a autenticação corporativa de uma aplicação web de IA usando OpenID Connect (Authorization Code + BFF).

- Os tokens ficam só no servidor; o navegador recebe apenas um cookie de sessão opaco (HttpOnly, Secure, SameSite).
- O id_token é validado por completo: assinatura via JWKS, iss, aud, nonce e exp.
- Proteção contra CSRF (state assinado e de vida curta), fixação de sessão (o ID da sessão é regenerado no login) e replay.
- O access_token é renovado de forma transparente pelo refresh_token, e o logout é integrado ao SSO.
- A autorização por recurso é verificada no provedor de identidade, com trilha de auditoria de quem rodou cada análise.
- Falhas no provedor de identidade mostram uma página de erro amigável com um ID de correlação e não expõem detalhes internos.

O módulo não tem acoplamento com a aplicação: é um middleware ASGI puro, com dependências injetáveis, e pode ser extraído como pacote reaproveitável. O trabalho apoia a meta da área de padronizar a autenticação e a camada de borda (proxy reverso) das aplicações que vão para produção. Limitações conhecidas, como sessões em memória numa única instância e PKCE, estão registradas como dívida técnica, cada uma com a condição para ser revista.
