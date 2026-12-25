# Auditoria funcional — KagglePilot

**Escopo:** revisão estática do código da branch `main` em 25/12/2026.  
**Importante:** esta auditoria verifica implementação no repositório; não equivale a teste manual em todos os navegadores nem confirma que serviços externos (Kaggle/provedores de IA) estejam configurados.

## Correções aplicadas nesta revisão

- **Projetos:** formulário agora trabalha com rascunho local e possui o comando explícito **Salvar alterações**; valida nome obrigatório. Antes, os campos eram gravados a cada digitação e não havia confirmação visível.
- **Tarefas:** adicionar tarefa manual e excluir tarefa, além de concluir/reabrir.
- **Experimentos:** editar nome, modelo, score, semente e notas; excluir registros.
- **Dados JSON:** não são mais exibidos incorretamente como se fossem tabelas CSV. A inspeção tabular fica indicada como limitação.
- **Build:** removido import não utilizado que fazia o TypeScript falhar.

## Matriz de funcionalidades

| Módulo | Estado real | O que está disponível | O que falta |
|---|---|---|---|
| Visão geral | Parcial | Indicadores, progresso, atalhos, gráfico de scores | Indicadores de execução real, alertas e atualização automática de métricas |
| Projetos | Parcial | Criar, selecionar, editar e salvar, importar/exportar backup | Excluir/duplicar projeto, formulário dedicado de criação, validação de URL Kaggle |
| Dados | Parcial | Importar CSV/TXT/JSON, armazenar localmente, baixar e excluir arquivos; auditoria CSV/TXT | Parquet, ZIP, imagens, pré-visualização de linhas, análise JSON profunda, amostragem e processamento de arquivos grandes |
| Tarefas | Parcial | Checklist inicial, concluir/reabrir, adicionar e excluir | Editar título/descrição, prioridade, prazo, responsável, categorias e reordenar |
| Código | Parcial | Editor de texto simples, execução Python via Pyodide Worker, saída, exportação de notebook | Salvar/carregar scripts, múltiplos arquivos, editor Monaco, terminal, instalar dependências, cancelar execução e acesso controlado aos datasets |
| Agentes IA | Parcial | Perfis especializados, chat, provedores OpenAI/Gemini/Claude/DeepSeek/compatível, cofre local criptografado, inserir código e exportar conversa | Execução de ferramentas/terminal, agentes autônomos coordenados, análise de dataset completo por partes, backend seguro para chaves e telemetria de custos |
| Conectar Kaggle | Parcial | Reconhecer URLs de competição/dataset/notebook/benchmark; consultar metadados e arquivos de competição/dataset via PHP | Download/importação automática, autenticação de notebook/benchmark, envio de submissões e OAuth |
| Experimentos | Parcial | Criar, editar, excluir e visualizar score informado manualmente | Execução integrada, comparação estatística, gráficos por métrica/seed, histórico de versões e ligação automática com código |
| Submissões | Parcial | Carregar CSV de exemplo e saída, comparar cabeçalhos/quantidade de linhas/valores vazios e baixar arquivo validado | Calcular métrica, validar IDs/duplicidade/intervalos semânticos e enviar ao Kaggle |
| Ajuda | Parcial | Busca textual simples, guia de cinco passos e FAQ | Documentação contextual completa, tutoriais por tela e diagnóstico de erros |
| PWA | Parcial | Manifesto, ícone, service worker e configuração de hospedagem | Testes de instalação/offline em dispositivos reais e estratégia de atualização/cache validada |
| Backend | Esqueleto | Endpoint de saúde, proxy Kaggle e schema SQL de metadados | Login, contas, sincronização, autorização, CSRF, rate limit, auditoria e gestão de sessões |

## Limitações técnicas que precisam permanecer explícitas

1. A aplicação é **local-first**: projetos, tarefas, datasets e experimentos ficam no IndexedDB do navegador. Não existe sincronização entre dispositivos.
2. O cofre de IA criptografa as conexões localmente com PBKDF2/AES-GCM. Isso protege os dados armazenados, mas não transforma chamadas diretas do navegador em arquitetura de produção; a chave é usada no cliente para chamar o provedor.
3. Os perfis de IA são instruções especializadas. Ainda não são agentes autônomos com execução de ferramentas, terminal ou validação automática de código.
4. A geração de notebook oferece um baseline genérico. A divisão aleatória e a escolha automática de classificação/regressão não são adequadas a todo problema; problemas temporais, agrupados, multilabel ou métricas específicas exigem adaptação.
5. O score dos experimentos é informado pelo usuário. O KagglePilot não afirma ter treinado ou medido modelos.
6. A validação de submissão é estrutural e não garante aceitação pelo Kaggle.
7. O frontend estático do GitHub Pages não executa PHP. A consulta autenticada ao Kaggle depende de endpoint PHP externo com HTTPS e configuração CORS.

## Próxima sequência recomendada para finalizar o produto

1. Completar CRUD de projetos, tarefas e arquivos de código; incluir confirmação, estados de salvamento e recuperação de rascunho.
2. Criar camada de dados comum para preview paginado, amostragem e processamento por partes; adicionar Parquet/ZIP apenas com limites e validação.
3. Integrar datasets ao ambiente Python com transferência controlada para o Worker e suporte a dependências.
4. Transformar experimentos em execuções reproduzíveis: configuração de validação, métrica, seed, artefatos e logs.
5. Implementar importação/download Kaggle no backend com autorização explícita e proteção de credenciais.
6. Criar backend de produção para autenticação, autorização, proxy de IA, rate limit, CSRF e sincronização.
7. Automatizar testes E2E dos fluxos críticos: criar/salvar projeto, importar arquivo, persistir após recarregar, configurar cofre, enviar prompt, executar Python, registrar experimento, validar submissão e restaurar backup.

## Critério de conclusão

Um módulo só deve ser marcado como concluído depois de possuir ações visíveis para as operações previstas, persistência confirmada, estados de carregamento/erro/sucesso e testes automatizados do fluxo principal. Recursos experimentais ou dependentes de serviço externo devem continuar identificados como parciais.
