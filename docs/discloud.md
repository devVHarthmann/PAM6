# Hospedagem na Discloud

## Arquitetura

- A Discloud executa o frontend Next.js como site.
- A Render executa a API NestJS.
- O Neon fornece o PostgreSQL usado pelo TypeORM.

O Next.js mantém as rotas BFF de autenticação e API. O navegador conversa com
o próprio site; o servidor Next encaminha as chamadas à Render e mantém o JWT
em cookie `HttpOnly`. Assim, não é necessário expor o token ao JavaScript nem
configurar CORS para chamadas diretas do navegador.

## Requisitos

A Discloud exige plano Platinum ou superior para hospedar sites e APIs, um
subdomínio Discloud e a porta `8080`. O plano Gold não atende a este deploy.

## Configuração do deploy pelo GitHub

O deploy pelo GitHub lê `discloud.config` e `.discloudignore` na raiz do
repositório. Esses arquivos já estão preparados para compilar e executar o
Next.js dentro de `frontend/`.

1. Confirme se o `ID` em `discloud.config` corresponde exatamente ao
   subdomínio cadastrado no painel da Discloud, sem o sufixo do domínio.
2. No painel da Discloud, configure `API_PROXY_TARGET` com a URL HTTPS pública
   do serviço NestJS na Render, por exemplo `https://pam6-api.onrender.com`.
3. Faça o deploy selecionando o repositório PAM6 e a branch de teste.

A configuração raiz instala dependências e executa o build dentro de
`frontend/`; o servidor Next.js inicia na porta `8080`. Não defina
`INFINITYFREE_BUILD=true` nem `NEXT_PUBLIC_API_MODE=php` neste ambiente; o
frontend deve usar o modo padrão `nest`.

Se optar por enviar manualmente somente a pasta `frontend`, use os arquivos
`frontend/discloud.config` e `frontend/.discloudignore` em vez da configuração
da raiz.

## API Render e banco Neon

Na Render, mantenha `DATABASE_URL` com a connection string pooled do Neon e
`JWT_SECRET` como segredo do serviço. As migrações do banco devem ser aplicadas
separadamente usando a conexão direta `DATABASE_URL_UNPOOLED`, antes do
primeiro uso. Consulte [documentação da API](api.md) para mais detalhes sobre
rotas e configuração do banco.

## Validação

Antes do upload, execute `npm ci` e `npm run build` dentro de `frontend`.
Depois do deploy, confira a página inicial, login/cadastro, uma chamada
autenticada e o endpoint `/health` da API Render.

Não publique `API_PROXY_TARGET` se ele contiver credenciais, nem armazene
`DATABASE_URL` ou `JWT_SECRET` nos arquivos versionados.
