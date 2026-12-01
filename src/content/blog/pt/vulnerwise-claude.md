---
title: 'Eu escrevi as regras, o Claude escreveu o código: 6 dias construindo o vulnerwise'
description: 'Como construí com um agente de IA um plugin público de auditoria de vulnerabilidades: planejar antes, etapas pequenas, testes como contrato, e os erros que só apareceram quando rodei a ferramenta de verdade.'
pubDate: '2026-12-01'
tags: [ia-aplicada, claude-code, engenharia-de-software, segurança]
draft: false
cover: ../../../assets/blog/vulnerwise.png
coverAlt: 'Ícone do vulnerwise: um escudo com uma árvore de dependências, com um dos nós destacado em laranja.'
---

Se você tem pressa (ou nenhuma paciência para texto longo), aqui vai o resumo:

- construí o [vulnerwise](https://github.com/Sidon/vulnerwise), um plugin que audita as dependências de um projeto atrás de vulnerabilidades conhecidas, em seis dias: quatro noites, das 19h às 22h30, e o sábado e o domingo inteiros;
- não editei uma linha de código, quem escreveu foi o Claude;
- eu defini o estilo (arquitetura hexagonal, boas práticas, planejar antes de codar), tomei as decisões e revisei cada etapa;
- os erros mais perigosos passaram por todos os testes e só apareceram quando rodei a ferramenta de verdade.

Se ainda quiser os detalhes, pegue o café.

## Uma conversa numa reunião

Numa reunião de trabalho, em novembro, a conversa foi parar em segurança. O pessoal comentava a quantidade de vulnerabilidades que vêm surgindo, e cada vez mais rápido, desde a chegada da IA. O assunto ficou na minha cabeça. À noite, em casa, fiquei pensando em como um agente de IA poderia ajudar do outro lado, a encontrar essas falhas nas dependências de um projeto, e resolvi criar uma skill para o Claude Code. Chamei de pyvulner: só Python, só em português.

Antes da primeira linha de código, escrevi uma especificação com as regras que eu queria ver respeitadas:

- uma versão flutuante de requisito, como `requests>=2.0`, fica como **indeterminada**, nunca como "segura";
- cada dado cita a fonte e a data da consulta, e nada é inventado (nem CVE, nem versão);
- se a ferramenta não encontrou nada, isso não prova que o projeto está seguro;
- se uma fonte de dados falha, o relatório avisa que está **degradado**.

E a regra de trabalho: "antes de escrever código, proponha a estrutura e espere minha aprovação. Depois avance em etapas pequenas."

Durante o desenvolvimento me perguntei: por que ficar só no Python? Pedi ao Claude para pesquisar se já existia algo parecido. Existia, claro. O osv-scanner, do Google, lê dezenas de formatos de lockfile, e o pip-audit resolve bem o caso do Python. Mas nenhum fazia o que eu queria: dizer o que está confirmado, o que é incerto e o que fazer, sem exagerar na conclusão. Decidi transformar a skill num projeto público, em inglês, para várias linguagens. Na noite seguinte nasceu o vulnerwise.

Seis dias depois ele estava na versão 0.3.0, com suporte a Python, npm, Rust, Go e SBOMs CycloneDX, instalável no Claude Code, no Copilot CLI, no Codex e no Antigravity. No caminho foram 55 commits, 23 etapas e 468 testes.

(Sim, há uma ironia aqui: a ferramenta existe para impedir que um agente de IA afirme mais do que sabe, e foi escrita por um agente de IA. Os cuidados que coloquei nela são os mesmos que precisei ter com quem a escrevia.)

## Contexto se constrói no caminho

Quase todo "especialista" em desenvolvimento com IA dá o mesmo conselho: deixe todo o contexto pronto no repositório antes de começar. Eu não trabalho assim. Uso pouco a skill grill-me (que acho útil, e às vezes uso), e prefiro ir criando o contexto à medida que desenvolvo.

A minha técnica é uma pasta temporária, fora do controle de versão, onde vou guardando documentos de contexto e de memória (a minha memória, não a do agente) durante o desenvolvimento. No vulnerwise, a proposta, o plano e o `CLAUDE.md` com as regras para o agente nasceram assim, quando senti falta deles. Abri o repositório novo, o README estava curto demais e não havia documento com a proposta. Então criamos.

Com a documentação é parecido: mantenho um rascunho que vai mudando ao longo do desenvolvimento, e a documentação de verdade sai no final.

## Etapas pequenas, sempre com o mesmo "quality gate"

Foram 23 etapas. Toda etapa terminava igual: testes, lint, checagem de tipos e validação do plugin, tudo verde, e um commit só dela. Eu olhava o resultado, aprovava ou corrigia, e só então a próxima começava.

Nas versões 0.2 e 0.3, o Claude passou a propor as decisões de cada versão numeradas (D1 a D7, E1 a E8), cada uma com a sua recomendação, e eu confirmava ou ajustava. Um exemplo: ele propôs usar o osv-scanner para ler os lockfiles que o vulnerwise não lê. Aceitei com uma condição, a de que a ferramenta nunca seria instalada no sistema do usuário, sem a sua solicitação, e que isso ficaria claro na documentação.

Desvios do plano aconteceram, e o combinado era que fossem declarados. Sempre que o Claude fez algo fora do previsto, avisou e explicou o motivo.

## Testes como contrato

As regras da especificação viraram testes. Se uma mudança fizesse uma versão flutuante aparecer como "segura", ou um CVE fora do catálogo de vulnerabilidades exploradas da CISA aparecer como "não explorado", algum teste falharia.

Nenhum teste acessa a rede: as respostas reais das APIs ficam gravadas. A arquitetura hexagonal também é verificada por teste (o domínio não faz I/O, e se alguém fizer, o teste reclama). E o Claude fazia testes de mutação: quebrava o código de propósito para ver se algum teste percebia. Foi assim que apareceu um caso do Go que nenhum teste cobria.

## Onde o Claude errou

Num teste, ele escreveu de cabeça um percentil EPSS de 0,94. O valor real, gravado da API, era 0,92554. A diferença é pequena, mas a regra "nunca inventar" vale para o código de teste também. Houve ainda os bugs de lógica de sempre, como cópias aninhadas de pacotes npm marcadas como dependência direta, e membros de um workspace Rust duplicando os achados da raiz.

Os erros que mais me preocuparam passaram por todos os testes. Eram relatórios que pareciam corretos e diziam algo falso:

- num SBOM, o log4j-core (Java, que o vulnerwise não analisa) aparecia só num aviso de rodapé, e o Log4Shell, uma das falhas mais famosas da história, passava despercebido. Virou uma linha "Não analisado" no resumo, e o resultado deixou de contar como limpo;
- também para um SBOM, o relatório dizia "import não encontrado" sobre um código-fonte que nem estava ali, violando o princípio de evidência da própria ferramenta;
- "Nenhuma vulnerabilidade confirmada" aparecia mesmo quando nenhum pacote tinha sido analisado. Hoje diz "Nada analisado".

Esses só aparecem quando alguém lê o relatório como usuário.

## Onde as travas de segurança seguraram

Duas vezes, o Claude montou um comando que terminava em `git checkout`, para restaurar arquivos depois de um teste de mutação. Isso teria apagado mudanças ainda não commitadas. O modo automático do Claude Code bloqueou o comando nas duas vezes, e ele refez usando cópias de backup.

Antes de tornar o repositório público, ele percebeu que os commits tinham o meu e-mail pessoal, e reescreveu o histórico com o e-mail anônimo do GitHub. Acertou na correção, mas o problema tinha sido criado por ele mesmo: vinha usando o e-mail da minha configuração global sem avisar.

## Quando ele discordou (e tinha razão)

Pedi para mover a chave de API do NVD para o mecanismo de configuração de plugins do Claude Code. Ele pesquisou e mostrou que, do jeito que o mecanismo funciona, ou a chave não chegaria aos scripts, ou ficaria exposta ao modelo. Recomendou deixar como estava, e eu concordei.

E antes de qualquer ação pública (push, tag, release, issue em projeto dos outros), ele pedia confirmação.

## O que eu faria diferente

Rodaria o produto de verdade mais cedo e com mais frequência. Os erros mais graves apareceram em execuções reais, e os testes unitários nunca os pegariam.

Verificaria os canais de distribuição antes de construir. Descobri tarde uma regra de um diretório de plugins que barra plugins com scripts para contas comuns, e ela teria mudado decisões de arquitetura se eu a conhecesse no primeiro dia.

Ajustaria o tamanho das aprovações ao risco. Muitas das minhas aprovações foram só "pode seguir". Etapas que só mexem em documentação podiam ir em bloco; release, publicação e decisão de arquitetura continuariam uma a uma.

## Próximos passos

Se você chegou até aqui tropeçando em CVE, EPSS, NVD, SBOM e catálogo da CISA, não está sozinho. A ferramenta mexe com muitos termos de segurança que nem todo profissional de software encontra no dia a dia (eu mesmo fui atrás de vários durante o projeto).

Por isso, o próximo post vai ser sobre esse contexto: uma documentação mais detalhada, quase um curso, explicando o que são esses termos, de onde vêm os dados e como ler um relatório de vulnerabilidades sem cair em falsa segurança.

## E o engenheiro, faz o quê?

O código foi todo do Claude. A especificação, o estilo, as decisões de produto e as correções de rumo foram minhas, e foram elas que definiram se o vulnerwise seria uma ferramenta confiável ou só mais uma que diz "nenhum problema encontrado".

O projeto está no [GitHub](https://github.com/Sidon/vulnerwise), com licença MIT. E fica a pergunta para quem também programa com um agente: que regras você precisou impor a ele? (Pode ser que as suas sejam melhores que as minhas, e eu gostaria de saber.)
