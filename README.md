# KagglePilot

Aplicação local-first em português para acompanhar competições Kaggle, inspecionar dados tabulares, organizar tarefas, executar Python no navegador e validar a estrutura de submissões.

## Funcionalidades implementadas

- SPA React + TypeScript estrito + Vite + Tailwind CSS.
- Interface responsiva, navegação mobile, tema claro/escuro e acessibilidade básica.
- Projetos independentes com URL, descrição, coluna alvo e métrica.
- Persistência local com IndexedDB/Dexie; datasets não são enviados ao servidor.
- Importação CSV/TXT com detecção de separador (vírgula, ponto e vírgula, TAB e pipe), suporte a BOM e inspeção de tipos, ausentes e cardinalidade.\n- Auditoria inicial de qualidade: linhas duplicadas, colunas vazias/constantes, cabeçalhos duplicados e linhas estruturalmente irregulares.\n- Geração de notebook Kaggle com baseline reproduzível (pré-processamento, imputação, one-hot encoding, Random Forest, holdout e geração de `submission.csv`).\n- Agentes de IA especialistas (arquitetura, dados, ML, revisão e tutoria), com suporte a OpenAI, Gemini, Claude, DeepSeek e endpoints compatíveis.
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
- Leitura de Parquet, ZIP, JSON e imagens ainda não está habilitada na interface.
- A validação de submissão verifica estrutura e cabeçalhos; não calcula a métrica oficial nem garante aceitação do Kaggle.
- O app não treina automaticamente modelos tabulares nem faz tuning/ensemble. O Python pode ser executado no navegador; cargas grandes devem ir para notebooks Kaggle.
- Experimentos são registrados pelo usuário; scores manuais não são apresentados como resultados executados pelo app.
- Os agentes de IA usam chaves BYOK em memória e chamadas diretas ao provedor; isso é um modo experimental, não uma arquitetura segura para produção/uso compartilhado. Para produção, use proxy backend autenticado.\n- A API PHP está apenas preparada com endpoint de saúde e SQL de metadados. Login, sincronização, CSRF e autorização ainda não foram implementados. A aplicação funciona sem backend.
- Tutorial interativo, glossário, tradução adicional e suporte para visão/texto/séries temporais ainda não foram implementados.
- Não há integração direta com API/MCP Kaggle no navegador: importação e submissão seguem fluxo manual. A autenticação oficial exige OAuth/PKCE ou token e deve ser intermediada por backend seguro; nunca armazene tokens Kaggle no frontend. Consulte `docs/KAGGLE-ANALYSIS.md` e `docs/AI-AGENTS.md`.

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
5. Para a futura API, importe `database/schema.sql`, configure credenciais fora da raiz pública e publique apenas os endpoints necessários. Nunca publique `config.php`.

Consulte [docs/DEPLOY-INFINITYFREE.md](docs/DEPLOY-INFINITYFREE.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) e a [análise da plataforma Kaggle](docs/KAGGLE-ANALYSIS.md).

## Privacidade e competição

Dados importados permanecem no navegador. Limpar os dados do site pode apagá-los; faça backups regulares. Leia e respeite as regras da competição, especialmente sobre dados externos, modelos pré-treinados, ferramentas de IA, equipes e limites de submissão. A pontuação pública pode induzir overfitting; priorize validação local confiável.
