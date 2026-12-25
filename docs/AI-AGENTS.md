# Agentes de IA do KagglePilot

## Funcionalidades

A tela **Agentes IA** oferece um assistente de desenvolvimento com perfis especializados:

- **Arquiteto:** estrutura de projetos, módulos, pipelines e organização de notebooks.
- **Engenheiro de dados:** EDA, limpeza, schemas, qualidade, transformação e feature engineering.
- **Engenheiro de ML:** baselines, validação, métricas, modelos e submissões.
- **Revisor:** revisão de código, vazamento de dados, bugs, performance e reprodutibilidade.
- **Tutor:** explicações técnicas e orientação passo a passo.

O usuário pode alternar entre os perfis e provedores na mesma tela. A conversa mantém o histórico em memória enquanto o componente está aberto. Respostas com blocos de código podem ser copiadas, baixadas como Markdown ou, quando identificadas como Python, inseridas no editor Python existente.

## Provedores suportados

| Provedor | API utilizada | Modelo sugerido (editável) |
|---|---|---|
| OpenAI / ChatGPT API | Responses API | `gpt-6.2-sol` |
| Google Gemini | Gemini generateContent | `gemini-3.8-flash` |
| Anthropic Claude | Messages API | `claude-sonnet-5-6` |
| DeepSeek | Chat Completions compatível com OpenAI | `deepseek-flash` |
| Outros | Endpoint HTTPS compatível com OpenAI Chat Completions | Definido pelo usuário |

Os identificadores de modelo são sugestões iniciais e podem mudar. O campo é editável para permitir modelos novos, aliases ou modelos habilitados na conta do usuário. Verifique disponibilidade e preço no painel de cada provedor.

## Contexto enviado ao modelo

Por padrão, cada solicitação inclui:
- Nome, URL, descrição, coluna alvo e métrica da competição.
- Nomes de datasets, tipo, dimensões e nomes das colunas.
- Histórico recente da conversa (até 16 mensagens).

O conteúdo dos arquivos CSV **não é enviado por padrão**. O usuário precisa marcar explicitamente a opção de incluir amostras; nesse caso, são incluídas até 10 linhas e 4 KB de cada arquivo importado. A opção deve ser usada somente com dados que possam ser compartilhados com o provedor escolhido.

## Chaves, privacidade e produção

A tela inclui um **cofre local de conexões de IA**:
- Permite cadastrar várias conexões, inclusive múltiplas contas do mesmo provedor, com nome, provedor, modelo, endpoint e chave.
- As credenciais são criptografadas no navegador com AES-256-GCM; a chave de criptografia é derivada da senha mestra por PBKDF2/SHA-256 (310.000 iterações).
- O cofre criptografado é persistido no armazenamento local do navegador. A senha mestra não é armazenada nem enviada.
- O usuário precisa desbloquear o cofre para acessar as conexões; há bloqueio automático após 15 minutos de inatividade e opção de bloqueio manual.
- A senha mestra não pode ser recuperada. Se for perdida, as conexões salvas não poderão ser descriptografadas.
- As credenciais descriptografadas permanecem temporariamente na memória da aplicação enquanto o cofre está desbloqueado.
- A criptografia local protege os dados armazenados, mas não protege contra malware, extensões maliciosas, XSS ou alguém com controle da sessão do navegador.
- A chave é transmitida diretamente ao endpoint do provedor. Chamadas diretas ainda expõem a chave ao ambiente do navegador e às ferramentas de rede.
- O tráfego e o uso da API são cobrados diretamente pelo provedor. Uma assinatura ChatGPT, Claude ou Gemini não equivale necessariamente a créditos de API.
- A chamada direta pode ser bloqueada por CORS, políticas da organização ou limitações do provedor. Para produção, prefira chamadas por backend.

**Não use a configuração direta com chaves de produção, contas compartilhadas ou dados sensíveis.** Para operação pública/produção, implemente um proxy backend autenticado com:
1. Autenticação e autorização por usuário.
2. Segredos em variáveis de ambiente/secret manager no servidor.
3. Rate limiting, quotas e limites de custo por usuário.
4. Proteção CSRF, validação de origem e limites de payload.
5. Logs sem chaves, prompts sensíveis ou conteúdo privado.
6. Política de retenção e consentimento explícito para envio de datasets.

O GitHub Pages atual é hospedagem estática e não fornece esse proxy. O esqueleto PHP existente ainda não implementa autenticação nem proxy de IA.

## Limites funcionais

Os perfis são agentes especialistas baseados em instruções de sistema; nesta versão, não são agentes autônomos com ferramentas, execução de shell, acesso ao Kaggle, navegação web ou edição direta do repositório. Eles geram respostas e artefatos textuais. O usuário revisa e decide quando inserir ou executar o código.

O código gerado não é executado automaticamente, não altera arquivos do projeto por conta própria e não é considerado validado até que o usuário o teste. A tela não promete resultados de competição nem pontuações.

## Referências oficiais

- OpenAI API e autenticação: https://developers.openai.com/api/reference/overview
- OpenAI Responses API: https://developers.openai.com/api/docs/guides/text
- OpenAI modelos: https://developers.openai.com/api/docs/models
- Gemini API: https://ai.google.dev/gemini-api/docs
- Gemini segurança de chave no browser: https://developers.google.com/learn/pathways/solution-ai-gemini-getting-started-web
- Anthropic autenticação e browser access: https://platform.claude.com/docs/en/manage-claude/authentication
- Anthropic modelos: https://platform.claude.com/docs/en/models/overview
- DeepSeek API: https://api-docs.deepseek.com/
