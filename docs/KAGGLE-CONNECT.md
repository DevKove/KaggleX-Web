# Integração Kaggle — configuração

## Recursos suportados

- Identificação local de URLs de competição (/competitions/<slug> e /c/<slug>), dataset (/datasets/<owner>/<slug>), notebook (/code/<owner>/<slug>) e benchmark (/benchmarks/...).
- Consulta autenticada de arquivos de competições e datasets pela API REST do Kaggle.
- Para competições, tenta localizar metadados adicionais pela listagem oficial de competições.
- A integração não baixa os arquivos nem envia submissões automaticamente nesta versão. A interface informa essa limitação.

A API oficial recomenda tokens/API keys para automações e OAuth 2.0 Authorization Code com PKCE para aplicações de terceiros. O endpoint PHP desta versão usa token pessoal KGAT, enviado no cabeçalho Bearer e nunca gravado no banco. Para um produto multiusuário, implementar OAuth/PKCE com armazenamento protegido de refresh tokens no servidor.

Fontes oficiais:
- https://www.kaggle.com/docs/api
- https://www.kaggle.com/docs/mcp

## Publicação do proxy PHP

1. Publique server/api/kaggle.php no servidor PHP com extensão cURL habilitada e HTTPS.
2. Não publique tokens no código, configuração do frontend ou repositório.
3. Configure no ambiente PHP a variável KAGGLEPILOT_ALLOWED_ORIGINS com a origem exata do frontend, por exemplo: https://devkove.github.io
4. Se usar mais de uma origem, separe-as por vírgula. Não use curingas.
5. No KagglePilot, em Conectar Kaggle, informe a URL HTTPS completa do endpoint e cole seu token KGAT no momento da consulta.
6. Gere um token em https://www.kaggle.com/settings e confira se você aceitou as regras da competição.

O frontend envia apenas uma URL Kaggle e o token no cabeçalho Authorization. O proxy valida o domínio Kaggle, limita os caminhos permitidos e consulta somente endpoints fixos da API Kaggle. Respostas e tokens não são armazenados pelo proxy.

## Limitações de hospedagem

GitHub Pages é estático e não executa PHP. Portanto, o endpoint precisa estar publicado separadamente em uma hospedagem PHP. O endpoint exige HTTPS, cURL e configuração de CORS por origem. A conexão entre frontend e proxy é independente da persistência local do KagglePilot.

## Segurança e próximos passos

- Token digitado permanece apenas na memória do componente React e é limpo após consulta bem-sucedida ou ao sair da tela.
- Nunca use token KGAT em mensagens para agentes de IA.
- O proxy não grava tokens, mas a hospedagem ainda deve aplicar HTTPS, atualização de PHP, limites de requisição e logs sem cabeçalhos de autenticação.
- A autenticação por token pessoal é um caminho inicial para uso individual. Antes de oferecer acesso multiusuário, substituir por OAuth 2.0 PKCE, sessões server-side, proteção CSRF, rate limiting por usuário e revogação de conexão.
- Downloads de arquivos, sincronização periódica, notebooks e benchmarks via MCP e envio de submissões exigem etapas próprias de implementação e confirmação do usuário.