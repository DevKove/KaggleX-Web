# KagglePilot — proposta de arquitetura (Fase 1)

> Documento de decisão técnica. Esta fase ainda não implementa funcionalidades: a estrutura e as escolhas abaixo serão confirmadas antes do primeiro código.

## 1. Objetivo

Construir uma aplicação web em português do Brasil para organizar competições Kaggle, analisar dados localmente, orientar experimentos e gerar submissões válidas. O navegador será o ambiente principal de trabalho; o servidor InfinityFree servirá apenas a interface estática e, se aprovado, uma API PHP pequena para autenticação e sincronização de metadados.

Dados de treino, teste e arquivos de submissão permanecem no dispositivo do usuário. O sistema não promete posições ou vitórias no leaderboard.

## 2. Arquitetura proposta

### Front-end

- **React + TypeScript estrito + Vite**: aplicação SPA, compilada localmente.
- **Tailwind CSS**: componentes responsivos, temas claro/escuro e tokens visuais centralizados.
- **React Router**: rotas internas com fallback por `.htaccess`.
- **Zustand** (ou Context para estado realmente simples): estado de interface; dados persistentes ficam no IndexedDB.
- **Dexie + IndexedDB**: projetos, metadados dos arquivos, tarefas, código e experimentos.
- **Web Workers**: isolamento de análises e execução Python; a interface nunca deve bloquear durante processamento.
- **Pyodide**: carregamento sob demanda, com versão fixa e pacotes previamente verificados quanto à compatibilidade.
- **DuckDB-Wasm**: leitura/consulta de CSV e Parquet sob demanda, também com versão fixa.
- **Monaco Editor**: carregamento somente ao abrir a área de código.
- **PWA**: service worker para shell e recursos essenciais; bibliotecas grandes de runtime serão cacheadas de forma controlada, respeitando armazenamento disponível.

### Back-end opcional

- PHP puro, com PDO e MySQL, sem Composer obrigatório nem processos persistentes.
- API same-origin em `/api`, com respostas JSON e validação de entrada.
- Sessões seguras, `password_hash/password_verify`, consultas preparadas, CSRF, limitação de tentativas e autorização por proprietário.
- Sincronizar somente contas, preferências e metadados de projetos/experimentos. Nunca enviar datasets ao servidor.
- Credenciais fora da raiz pública, com arquivo de exemplo sem segredos.
- SQL versionado para importação pelo phpMyAdmin.

### Fluxo de dados

1. O usuário cria ou abre um projeto no navegador.
2. Importa arquivos localmente; o app registra metadados e mantém os dados no IndexedDB.
3. DuckDB-Wasm faz inspeções e consultas; Pyodide executa análises e modelos compatíveis.
4. Quando o volume ou o custo computacional for alto, o app gera notebook `.ipynb` para execução no Kaggle.
5. O app valida o CSV de submissão localmente contra o exemplo e oferece o download.
6. A sincronização PHP, se habilitada, envia apenas metadados explicitamente permitidos.

## 3. Árvore de pastas proposta

```text
KaggleX-Web/
├── public/
│   ├── .htaccess                 # Regras de HTTPS e fallback SPA
│   ├── manifest.webmanifest
│   ├── icons/
│   └── offline.html
├── src/
│   ├── app/                      # Bootstrap, rotas e providers
│   ├── components/               # Componentes reutilizáveis
│   ├── features/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── data/
│   │   ├── tasks/
│   │   ├── code/
│   │   ├── experiments/
│   │   ├── submissions/
│   │   └── help/
│   ├── workers/                  # Workers Pyodide e processamento
│   ├── services/
│   │   ├── storage/              # Dexie e repositórios IndexedDB
│   │   ├── data-engine/          # DuckDB-Wasm
│   │   ├── python/               # Integração Pyodide
│   │   └── export/               # CSV, JSON e notebooks
│   ├── i18n/                     # Textos pt-BR e estrutura para idiomas
│   ├── styles/
│   ├── types/
│   └── main.tsx
├── server/
│   ├── api/                      # Endpoints PHP same-origin
│   ├── src/                      # Serviços, validação e segurança
│   └── config.example.php
├── database/
│   └── schema.sql
├── scripts/
│   ├── build-deploy.mjs          # Build local e montagem do pacote
│   └── check-file-limits.mjs     # Bloqueia arquivos acima dos limites
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOY-INFINITYFREE.md
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
└── README.md
```

O diretório de publicação será gerado localmente (por exemplo, `dist/`) e conterá somente os arquivos finais necessários em `htdocs`. `node_modules`, fontes de desenvolvimento, testes e segredos não serão enviados ao servidor.

## 4. Decisões de hospedagem e limites

A documentação pública consultada do InfinityFree confirma PHP/MySQL e HTTPS, mas também informa restrições relevantes ao plano gratuito: sem Node.js no servidor, SSH/linha de comando, cron ou processos persistentes; acesso ao MySQL restrito aos sites da própria conta; e proteção que pode bloquear clientes automatizados. A página pública atual anuncia PHP 8.4 e MySQL 8.0/MariaDB 11.4; a versão efetivamente disponível deve ser conferida no painel da conta antes de fechar a implementação PHP.

Limites de arquivos publicados informados pelo suporte: HTML/PHP/JS até 1 MB por arquivo, `.htaccess` até 10 KB e demais arquivos até 10 MB. O processo de build deverá validar esses limites e falhar com relatório claro. Não vou tratar limites de acessos diários ou inodes como garantidos sem confirmação atual para a conta.

Fontes:
- https://www.infinityfree.com/
- https://forum.infinityfree.com/t/what-can-i-do-with-my-hosting-account/49316
- https://forum.infinityfree.com/t/file-size-and-upload-limits/49308

## 5. Decisões de implementação da Fase 1

- Entregar primeiro a estrutura visual navegável, responsiva e acessível.
- Criar dashboard e telas-base das sete áreas: Projetos, Dados, Tarefas, Código, Experimentos, Submissões e Ajuda.
- Implementar estados vazios reais e navegação funcional; não apresentar dados fictícios como execução real.
- Preparar build local e pacote de publicação em `htdocs`.
- Configurar fallback de rotas, HTTPS e verificador de tamanho dos artefatos.
- Validar o build e documentar o procedimento FTP.
- Não carregar Pyodide, DuckDB ou Monaco no primeiro carregamento da interface.
- Não implementar autenticação/sincronização até a decisão sobre o back-end opcional.

## 6. Perguntas que precisam de confirmação

1. **Nome do produto:** manter “KagglePilot” (nome proposto no documento) ou usar “KaggleX” para alinhar ao repositório?
2. **Autenticação:** a primeira versão deve funcionar totalmente sem login e salvar tudo localmente, deixando login/sincronização para uma fase posterior? (Recomendação: sim.)
3. **Identidade visual:** prefere uma interface escura estilo ambiente de ciência de dados, ou claro/escuro com tema inicial claro?
4. **Idioma:** iniciar exclusivamente em pt-BR, mas já estruturar os textos para tradução futura? (Recomendação: sim.)
5. **Publicação:** o destino é uma conta InfinityFree já existente? Se sim, informe o domínio/subdomínio para eu ajustar a configuração de base e os testes de rotas. Não envie senhas ou credenciais.

## 7. Critério para iniciar a codificação

Após confirmar as decisões acima, inicio a Fase 1 no branch `main` (ou em um branch separado, se preferir), preservando os arquivos existentes. Ao concluir, entrego o commit, a árvore efetiva, os comandos de validação e o pacote pronto para FTP. A fase termina para seu teste antes de avançarmos para importação e análise de dados.
