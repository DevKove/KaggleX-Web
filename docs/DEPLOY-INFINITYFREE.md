# Publicação no InfinityFree

## Arquitetura de implantação

InfinityFree recebe somente o resultado compilado. Node.js, npm, TypeScript e Vite são executados no computador de desenvolvimento; não há build no servidor.

## Publicação

1. Instale Node.js 20.19+ ou 22.12+ e npm no computador.
2. Clone o repositório e execute `npm install`.
3. Execute `npm run build`. O processo verifica TypeScript, gera `dist/` e valida os limites por arquivo.
4. Envie todo o conteúdo de `dist/` para a pasta `htdocs/` usando FTP.
5. Confirme que o arquivo oculto `.htaccess` foi enviado.
6. Ative HTTPS/SSL no painel.
7. Teste a página inicial, recarga direta e uso offline após o primeiro carregamento.

## Limites relevantes

A documentação de suporte informa limite de 1 MB para HTML/PHP/JS, 10 KB para `.htaccess` e 10 MB para outros arquivos. O projeto verifica esses limites no build.

O InfinityFree informa que o plano gratuito não oferece Node.js, SSH, cron jobs, WebSockets ou processos persistentes; MySQL só pode ser acessado pelos sites hospedados na própria conta. O site oficial anuncia PHP 8.4 e MySQL 8.0/MariaDB 11.4, mas a versão efetiva deve ser confirmada no painel da conta.

Fontes:
- https://www.infinityfree.com/
- https://forum.infinityfree.com/t/file-size-and-upload-limits/49308
- https://forum.infinityfree.com/t/what-can-i-do-with-my-hosting-account/49316
- https://forum.infinityfree.com/t/can-i-ssh-into-the-host-and-run-commands-like-npm-install/59811

## Diagnóstico

- **Tela branca:** confira Console e Network; verifique se os arquivos de `dist/assets` foram enviados.
- **404 ao recarregar:** confirme `mod_rewrite` e `.htaccess` na raiz de `htdocs`.
- **Pyodide não inicia:** confira acesso à CDN, WebAssembly e Workers; o restante do app funciona sem Python.
- **Service worker antigo:** limpe o cache do site após publicar uma versão nova.
- **Arquivo acima do limite:** o build falha e lista o caminho e o tamanho.

## Segurança

Não envie `.env`, senhas, chaves de IA, dumps ou configurações PHP privadas ao GitHub ou ao diretório público. A aplicação atual não requer credenciais. A API PHP é opcional e ainda não implementa autenticação/sincronização.
