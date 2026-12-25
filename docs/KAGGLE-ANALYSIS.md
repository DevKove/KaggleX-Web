# Análise da plataforma Kaggle e alinhamento do KagglePilot

**Referência consultada:** documentação oficial e páginas públicas do Kaggle, revisadas em dezembro de 2026.

## 1. Como o Kaggle organiza o trabalho

O Kaggle não é apenas um repositório de competições. A plataforma reúne:

- **Competições:** desafios preditivos clássicos, Code Competitions, competições em duas etapas, playground/getting started, hackathons e simulações.
- **Datasets:** descoberta, versionamento e compartilhamento de conjuntos de dados.
- **Notebooks:** ambiente Jupyter gerenciado, versões reproduzíveis, inputs anexados (datasets, competições, modelos e outputs de outros notebooks), colaboração e agendamento.
- **Models:** catálogo de modelos pré-treinados, com frameworks, variações, model cards, exemplos e discussões.
- **Learn e comunidade:** conteúdo educacional, notebooks públicos, fóruns e discussões.
- **Benchmarks:** tarefas e leaderboards para avaliação de modelos, incluindo avaliações de LLMs. A página inicial atual dá grande destaque a benchmarks e avaliações de IA.

## 2. Implicações técnicas para quem participa de competições

### Regras e formato da competição
Antes de baixar dados ou submeter, o usuário deve aceitar as regras. É necessário verificar descrição, dados, métrica, cronograma, premiações, prazos e restrições. Nem toda competição aceita o mesmo tipo de submissão.

### Tipos de competição
- **Clássica:** download dos dados, treino local ou em notebook e upload do arquivo de previsões.
- **Code Competition:** submissão executada a partir de um Kaggle Notebook, sujeita aos limites de hardware, runtime, internet e uso de dados externos definidos pela competição.
- **Duas etapas:** o conjunto de teste pode mudar entre etapas; o código deve tolerar dados não vistos.
- **Hackathon:** pode exigir writeup, notebook, vídeo, app ou outros artefatos, e a avaliação pode ser feita por critérios definidos pelos jurados.
- **Simulação:** a entrega pode ser um agente executável, não um CSV.
- **Benchmarks:** envolvem tarefas, modelos e avaliações reproduzíveis; são um fluxo diferente de uma competição tabular tradicional.

### Validação e leaderboard
O leaderboard público pode usar apenas uma parte dos dados de teste. A posição pública não garante o resultado privado. Repetidas tentativas orientadas pelo leaderboard podem causar overfitting. O Kaggle também alerta para vazamento de dados, como uso de informação futura ou proxies da variável alvo.

### Notebooks
Notebooks são versionados: uma versão salva registra código, outputs, fontes de dados e metadados do ambiente. O Kaggle permite anexar múltiplas fontes de input e encadear outputs de notebooks. Isso favorece reprodutibilidade, mas exige registrar versões, sementes, fontes e parâmetros.

## 3. O que o KagglePilot já cobre após esta revisão

| Necessidade | Cobertura no KagglePilot |
|---|---|
| Organizar competição e registrar URL, alvo e métrica | Implementado |
| Importar dados tabulares | CSV/TXT; delimitadores comuns detectados automaticamente |
| Inspecionar qualidade inicial | Ausentes, tipo estimado, cardinalidade, duplicatas, colunas vazias/constantes e irregularidades de linhas |
| Planejar etapas | Checklist de dez fases |
| Executar código | Pyodide no navegador para testes pequenos; não substitui o runtime Kaggle |
| Criar ponto de partida | Notebook Jupyter com baseline, pré-processamento, holdout e geração de submissão |
| Registrar experimentos | Registro manual; scores devem ser informados pelo usuário |
| Conferir submissão | Estrutura, cabeçalhos, quantidade de linhas e valores vazios |
| Backup | Exportação/restauração local |

## 4. Limitações que permanecem explícitas

- O notebook baseline usa heurística para inferir classificação/regressão e uma validação holdout simples. O usuário deve confirmar o tipo do problema, a métrica oficial, o split correto e as regras.
- Não há garantia de que o baseline rode sem ajustes em todos os datasets. Arquivos com nomes incomuns, múltiplos CSVs com o mesmo padrão ou formatos especiais exigem configuração manual.
- Não há KFold/StratifiedKFold/GroupKFold/TimeSeriesSplit automatizado, tuning, ensemble, análise de importância, análise de erro ou validação da métrica oficial na interface.
- O diagnóstico de dados é exploratório; não detecta todos os vazamentos, inconsistências semânticas ou problemas de distribuição.
- O app ainda não gerencia datasets/modelos/notebooks remotos, versões Kaggle, sessões de GPU, submissões ou leaderboards via API.
- O KagglePilot continua focado inicialmente em competições preditivas tabulares. Visão computacional, NLP, séries temporais, hackathons, simulações e Benchmarks exigem fluxos próprios.

## 5. Integração oficial com Kaggle: caminho seguro

O Kaggle disponibiliza:
- **Kaggle CLI** e **kagglehub** para fluxos programáticos.
- **OAuth 2.0 Authorization Code com PKCE** para aplicações de terceiros.
- **MCP oficial** em https://www.kaggle.com/mcp, com ferramentas para notebooks, competições, datasets, modelos e benchmarks.

A integração futura deve ocorrer por um backend confiável ou por um cliente local controlado pelo usuário. Não se deve inserir API keys ou tokens no JavaScript público, IndexedDB exportável ou repositório. O backend precisará implementar armazenamento seguro de credenciais, autorização por usuário, proteção CSRF, rate limiting, logs sem segredos e escopos mínimos. A hospedagem estática atual do GitHub Pages não executa esse backend.

## 6. Próximas prioridades recomendadas

1. Metadados completos de competição: tipo, métrica, direção (minimizar/maximizar), prazos, limite de submissões e regras externas.
2. Validação configurável: holdout, KFold, estratificada, grupos e temporal.
3. Comparação real de experimentos: parâmetros, folds, média/desvio, duração, artefatos e origem do score.
4. Importação escalável com DuckDB-Wasm/Parquet e profiling por amostragem.
5. Integração segura com Kaggle CLI/API/MCP, começando por consulta de competições e datasets; submissão somente após confirmação explícita do usuário.
6. Fluxos específicos para visão, texto, séries temporais, Code Competitions, hackathons e Benchmarks.

## Fontes oficiais

- https://www.kaggle.com/
- https://www.kaggle.com/docs/competitions
- https://www.kaggle.com/docs/datasets
- https://www.kaggle.com/docs/notebooks
- https://www.kaggle.com/docs/models
- https://www.kaggle.com/docs/api
- https://www.kaggle.com/docs/mcp
- https://www.kaggle.com/docs/benchmarks
