# KagglePilot

Aplicação local-first em português para acompanhar competições Kaggle, inspecionar dados tabulares, organizar tarefas, executar Python no navegador e validar a estrutura de submissões.

## Funcionalidades implementadas

- SPA React + TypeScript estrito + Vite + Tailwind CSS.
- Interface responsiva, navegação mobile, tema claro/escuro e acessibilidade básica.
- Projetos independentes com URL, descrição, coluna alvo e métrica.
- Integração Kaggle: identifica URLs de competições, datasets, notebooks e benchmarks; consulta autenticada de arquivos de competições/datasets via proxy PHP.
- Persistência local com IndexedDB/Dexie; datasets não são enviados ao servidor.
- Importação CSV/TXT/JSON; CSV/TXT têm detecção de separador (vírgula, ponto e vírgula, TAB e pipe), suporte a BOM e inspeção de tipos, ausentes e cardinalidade. JSON tem leitura estrutural básica.
- Auditoria inicial de qualidade: linhas duplicadas, colunas vazias/constantes, cabeçalhos duplicados e linhas estruturalmente irregulares.
- Geração de notebook Kaggle com baseline reproduzível (pré-processamento, imputação, one-hot encoding, Random Forest, holdout e geração de `submission.csv`).
- Agentes de IA especialistas (arquitetura, dados, ML, revisão e tutoria), com suporte a OpenAI, Gemini, Claude, DeepSeek e endpoints compatíveis.
- Checklist com dez fases do processo de competição.
- Execução Python com Pyodide 0.26.4 em Web Worker.
- Registro manual de experimentos e visualização de scores informados.
- Geração de notebook .ipynb para continuar no Kaggle.
- Validação estrutural de submission.csv contra sample_submission.csv.
- Exportação e restauração de backup de projeto.
- PWA com cache inicial, .htaccess e verificador de limites para InfinityFree.
- SQL e configuração de exemplo para futura sincronização de metadados via PHP.

## Limitações atuais — não confundir com recursos concluídos

- DuckDB-Wasm e Monaco Editor ainda não estão integrados.
- Leitura de Parquet, ZIP e imagens ainda não está habilitada. JSON é importado para leitura estrutural básica, sem auditoria tabular completa.
- A validação de submissão verifica estrutura e cabeçalhos; não calcula a métrica oficial nem garante aceitação do Kaggle.
- O app não treina automaticamente modelos tabulares nem faz tuning/ensemble. O Python pode ser executado no navegador; cargas grandes devem ir para notebooks Kaggle.
- Experimentos são registrados pelo usuário; scores manuais não são apresentados como resultados executados pelo app.
- O cofre de conexões armazena múltiplas chaves BYOK criptografadas localmente com PBKDF2 + AES-GCM; as chamadas aos provedores são diretas do navegador e continuam sendo um modo experimental, não uma arquitetura segura para produção/uso compartilhado. Para produção, use proxy backend autenticado.
- A API PHP está apenas preparada com endpoint de saúde e SQL de metadados. Login, sincronização, CSRF e autorização ainda não foram implementados. A aplicação funciona sem backend.
- Tutorial interativo, glossário, tradução adicional e suporte para visão/texto/séries temporais ainda não foram implementados.
- A integração Kaggle identifica quatro tipos de URL e consulta metadados/listas de arquivos de competições e datasets via endpoint PHP autenticado com token KGAT. Notebooks e benchmarks são identificados, mas ainda não possuem consulta autenticada neste endpoint. O download/importação automática de arquivos e submissões ainda não estão habilitados.
- O proxy PHP deve ser hospedado com HTTPS e configurado com KAGGLEPILOT_ALLOWED_ORIGINS; GitHub Pages não executa PHP. O token é enviado somente durante a consulta e não é persistido pelo frontend. Para uma aplicação pública/multiusuário, evoluir para OAuth 2.0 PKCE e armazenamento seguro no servidor. Consulte docs/KAGGLE-CONNECT.md.

## Ambiente local

Requer Node.js 20.19+ ou 22.12+ e npm.

```bash
npm install
npm run dev
```

## Build e testes

```bash
npm run build
```

O build executa verificação TypeScript, Vite e validação dos limites de tamanho dos arquivos em `dist/`. Os testes unitários cobrem parsing CSV, inspeção e validação estrutural. O workflow do GitHub Actions executa build e testes em pushes e pull requests.

## Publicação InfinityFree

1. Execute `npm install` e `npm run build` localmente.
2. Envie **todo o conteúdo de `dist/`** para `htdocs/` por FTP. Inclua o arquivo oculto `.htaccess`.
3. Ative HTTPS no painel e teste abertura e recarga das rotas.
4. O front-end local-first não exige banco ou PHP.
5. Para usar a integração Kaggle, publique também server/api/kaggle.php em uma hospedagem PHP com cURL e HTTPS. Configure KAGGLEPILOT_ALLOWED_ORIGINS=https://devkove.github.io (ou a origem exata do frontend). Informe a URL HTTPS completa do endpoint na tela Conectar Kaggle. Veja docs/KAGGLE-CONNECT.md.

Consulte [docs/DEPLOY-INFINITYFREE.md](docs/DEPLOY-INFINITYFREE.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) e a [análise da plataforma Kaggle](docs/KAGGLE-ANALYSIS.md).

## Privacidade e competição

Dados importados permanecem no navegador. Limpar os dados do site pode apagá-los; faça backups regulares. Leia e respeite as regras da competição, especialmente sobre dados externos, modelos pré-treinados, ferramentas de IA, equipes e limites de submissão. A pontuação pública pode induzir overfitting; priorize validação local confiável.
