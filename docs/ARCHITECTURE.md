# KagglePilot — arquitetura e estado da implementação

## Objetivo

Aplicação web em português do Brasil para acompanhar competições Kaggle desde a leitura das regras até a validação estrutural da submissão. O produto prioriza qualidade de validação, reprodutibilidade e processo; não promete vitória ou posição no leaderboard.

## Arquitetura implantada

- **React 18 + TypeScript estrito + Vite 6**: SPA compilada localmente.
- **Tailwind CSS 4**: pipeline de estilos; CSS próprio define tokens, componentes e temas.
- **Dexie + IndexedDB**: projetos, datasets, tarefas e experimentos persistidos no navegador.
- **Pyodide 0.26.4 + Web Worker clássico**: execução Python isolada, carregada sob demanda pela CDN.
- **Recharts**: visualização de scores de validação informados pelo usuário.\n- **Agentes de IA**: adaptadores REST para OpenAI Responses, Gemini generateContent, Anthropic Messages e API compatível com OpenAI (DeepSeek e endpoints personalizados).
- **PWA**: manifesto, ícone SVG, service worker e cache inicial.
- **PHP/MySQL opcional**: schema de metadados, configuração de exemplo e endpoint de saúde. A autenticação/sincronização ainda não está implementada.

## Fluxo atual

1. Criar um projeto e informar URL, descrição, coluna alvo e métrica.
2. Importar arquivos CSV/TXT; o conteúdo permanece no IndexedDB do navegador.
3. Inspecionar nomes de colunas, tipos estimados, ausentes e cardinalidade.
4. Acompanhar checklist com dez etapas de uma competição.
5. Executar código Python no Worker ou gerar notebook baseline para Kaggle com pré-processamento, holdout, Random Forest e arquivo submission.csv.
6. Registrar manualmente experimentos e scores efetivamente obtidos.
7. Comparar cabeçalho, ordem das colunas e quantidade de linhas de submission.csv com sample_submission.csv.
8. Usar agentes especialistas para gerar e revisar código; inserir blocos Python no editor ou baixar respostas.\n9. Exportar/restaurar backup JSON do projeto.

## Estrutura principal

```text
public/                 # .htaccess, manifesto, ícone e service worker
src/
  App.tsx               # telas e fluxos da SPA
  db.ts                 # esquema Dexie / IndexedDB
  csv.ts                # parser, inspeção e validação CSV
  csv.test.ts           # testes unitários CSV
  notebook.ts           # exportação .ipynb
  python.worker.ts      # runtime Pyodide em Worker
  style.css             # interface e responsividade
  main.tsx              # bootstrap React e PWA
database/schema.sql     # metadados para backend futuro
server/                 # configuração modelo e health endpoint PHP
scripts/                # verificador de limites do build
docs/                   # arquitetura e publicação
```

## Restrições do InfinityFree verificadas

A hospedagem gratuita não oferece Node.js, SSH, cron jobs, WebSockets ou processos persistentes; o build deve ocorrer no computador e somente os artefatos de `dist/` devem ser enviados por FTP. O MySQL do plano gratuito é acessível apenas pelos sites hospedados na própria conta. O site oficial anuncia PHP 8.4 e MySQL 8.0/MariaDB 11.4; a versão ativa deve ser conferida no painel da conta.

Limites documentados: HTML/PHP/JS até 1 MB, `.htaccess` até 10 KB e demais arquivos até 10 MB. O script `scripts/check-file-limits.mjs` verifica os artefatos após o build.

Fontes:
- https://www.infinityfree.com/
- https://forum.infinityfree.com/t/file-size-and-upload-limits/49308
- https://forum.infinityfree.com/t/what-can-i-do-with-my-hosting-account/49316
- https://forum.infinityfree.com/t/can-i-ssh-into-the-host-and-run-commands-like-npm-install/59811

## Pendências técnicas conhecidas

- Integrar DuckDB-Wasm para consultas CSV/Parquet e Monaco Editor para edição.
- Suporte de importação Parquet, JSON, ZIP e imagens.
- Melhorar análise exploratória, detecção de vazamento e estimativa de memória.
- Implementar geradores de baseline/modelos tabulares, validação KFold/estratificada/grupo/temporal e métrica oficial configurável.
- Registrar duração, parâmetros, folds, média e desvio-padrão com origem dos resultados.
- Implementar autenticação PHP segura, CSRF, rate limiting, autorização por proprietário e sincronização somente de metadados.
- Tutorial interativo, glossário, FAQ pesquisável, i18n e testes E2E.
- Fluxos específicos de visão, texto e séries temporais com notebooks Kaggle.

## Critérios de integridade

Nenhum score deve ser inventado. Pontuações registradas manualmente devem ser identificadas como informadas pelo usuário. Código não executado deve ser apresentado como código não executado. Dados de competição não são enviados ao servidor. A validação estrutural de CSV não equivale à validação da métrica oficial nem garante aceitação pelo Kaggle.

## Análise da plataforma Kaggle

A análise das áreas de competições, datasets, notebooks, modelos, comunidade, API/MCP e Benchmarks, com recomendações e limitações do produto, está em [KAGGLE-ANALYSIS.md](./KAGGLE-ANALYSIS.md).
\n## Agentes de IA\n\nOs detalhes de provedores, contexto compartilhado, privacidade, limitações e arquitetura segura recomendada estão em [AI-AGENTS.md](./AI-AGENTS.md). As chaves não são persistidas. A chamada direta pelo browser é apenas experimental; o deploy estático não fornece um proxy seguro.\n