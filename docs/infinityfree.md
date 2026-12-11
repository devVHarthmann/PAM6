# Publicação no InfinityFree

## Compatibilidade e arquitetura

O plano gratuito do InfinityFree fornece hospedagem PHP e MySQL. Ele não executa
os servidores Next.js ou NestJS. Para esse destino:

- o frontend Next.js é exportado como arquivos estáticos;
- `infinityfree/api` fornece endpoints REST em PHP com PDO;
- o schema da hospedagem é MySQL e está em `infinityfree/database/schema.sql`;
- o projeto NestJS/PostgreSQL/Neon permanece no repositório, mas não é executado
  pela hospedagem PHP.

O banco MySQL da hospedagem é independente do projeto PostgreSQL do Neon. Este
fluxo não transfere dados entre eles.

## Gerar o pacote

Pré-requisitos locais: Node.js/npm, dependências do frontend instaladas e uma
conta InfinityFree com um banco MySQL criado.

```powershell
cd frontend
npm install
cd ..
npm run infinityfree:build
```

O pacote pronto será criado em `dist/infinityfree`. O script inclui os arquivos
exportados do frontend, as regras Apache e a API PHP. Não inclui `config.php`,
credenciais nem a cópia do schema; o arquivo SQL deve ser importado pelo
phpMyAdmin do painel da hospedagem.

## Configurar MySQL e segredos

1. Crie o banco e o usuário MySQL pelo painel InfinityFree.
2. Abra o phpMyAdmin correspondente e importe
   `infinityfree/database/schema.sql`.
3. No pacote, faça uma cópia de `api/config.example.php` chamada `api/config.php`.
4. Preencha `host`, `name`, `user` e `password` com os valores que o painel
   InfinityFree mostra. Gere também uma chave JWT aleatória com pelo menos 32
   caracteres.
5. Envie o conteúdo do pacote para `htdocs` com FTP ou File Manager. Não envie
   `config.example.php` como arquivo de configuração ativo; o PHP lê apenas
   `config.php`.

O servidor Apache bloqueia acesso HTTP aos dois arquivos de configuração. O
`.gitignore` também exclui `infinityfree/api/config.php`; não coloque senhas no
repositório, em issues ou no chat.

## Rotas e diferenças

A URL-base da API é `/api`; por exemplo, `GET /api/health`. Autenticação usa
Bearer JWT e as rotas de dados correspondem às de `docs/api.md`, incluindo
paginação, filtros, pagamentos parciais e recorrência. A rota de saúde testa a
conexão MySQL configurada.

As cobranças recorrentes são materializadas de forma idempotente quando uma
lista de contas ou o dashboard é consultado. Isso evita depender de um processo
Node ou de um cron externo na hospedagem compartilhada.

O frontend atual ainda usa dados de demonstração e estado local; exportá-lo não
o conecta automaticamente à API. A integração da interface com login e CRUD
persistente é uma etapa separada.
