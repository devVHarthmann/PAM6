# Alternativa: publicação do frontend na InfinityFree

## Arquitetura

Esta é uma alternativa ao deploy principal documentado em
[docs/discloud.md](discloud.md). Ela usa três serviços:

- InfinityFree publica a exportação estática do frontend Next.js e executa um
  pequeno proxy PHP no mesmo domínio;
- Render executa a API REST NestJS;
- Neon fornece o PostgreSQL usado pelo TypeORM.

O PHP encaminha as solicitações do navegador para a API Render e mantém o JWT
em um cookie `HttpOnly`, `Secure` e `SameSite=Lax`. O token não é devolvido ao
JavaScript. A hospedagem InfinityFree não precisa de um banco MySQL para este
fluxo. A implementação PHP/MySQL anterior permanece em `infinityfree/api`, mas
não é incluída no pacote padrão.

## Gerar o pacote

Pré-requisitos locais: Node.js/npm, dependências do frontend instaladas e
contas configuradas na InfinityFree, Render e Neon.

```powershell
cd frontend
npm install
cd ..
npm run infinityfree:build
```

O pacote pronto será criado em `dist/infinityfree`. Ele inclui os arquivos
estáticos, as regras Apache e o proxy PHP em `api`. Não inclui `config.php` nem
credenciais.

O build usa uma cópia temporária do frontend sem as rotas de servidor Next.js,
configura a API PHP local como proxy e remove a cópia temporária ao terminar.
O modo Next.js tradicional e suas rotas BFF permanecem disponíveis para
desenvolvimento e hospedagens que executem Node.js.

## Publicar a API NestJS na Render

O arquivo `render.yaml` define a API como serviço Node.js com raiz em `backend`,
build `npm ci --include=dev && npm run build`, inicialização
`npm run start:prod` e health check em `/health`.

1. No painel Render, crie um Blueprint a partir do repositório e selecione
   `render.yaml`.
2. No serviço, configure `DATABASE_URL` com a connection string pooled do
   Neon (o hostname contém `-pooler`). O Blueprint gera `JWT_SECRET`; mantenha
   os dois valores como variáveis secretas do serviço.
3. Antes do primeiro uso, aplique as migrações ao Neon com a connection string
   direta (`DATABASE_URL_UNPOOLED`), usando `npm run backend:migration:run`.
   Não use a URL pooled para executar migrações.
4. Após o deploy, copie a URL HTTPS pública do serviço Render.

## Configurar e publicar o frontend InfinityFree

1. No pacote, copie `api/config.example.php` para `api/config.php` e substitua
   `https://your-render-service.onrender.com` pela URL HTTPS real da API.
2. Envie o conteúdo de `dist/infinityfree` para `htdocs` pelo FTP ou File
   Manager. Publique o site com HTTPS ativo; o cookie de sessão exige conexão
   segura.
3. Não envie `config.example.php` como configuração ativa. O Apache bloqueia o
   acesso HTTP aos arquivos `config.php` e `config.example.php`.

O proxy encaminha `GET /api/health` para `/health` na Render e encaminha as
rotas de autenticação e recursos para a API NestJS. As listagens paginadas,
contas, pagamentos, metas e dashboard continuam sob responsabilidade do NestJS
e usam o PostgreSQL do Neon. A API NestJS aceita somente JWT Bearer; o proxy
converte o cookie `HttpOnly` em cabeçalho Bearer servidor a servidor.

O tráfego do navegador permanece no domínio InfinityFree; portanto, não é
necessário habilitar CORS para o fluxo normal. Se a interface passar a chamar a
API Render diretamente, configure `FRONTEND_ORIGIN` na Render com a origem
exata do site e reveja a estratégia de autenticação antes de expor o JWT ao
navegador.

## Limitações e segurança

- Não há migração automática de dados entre MySQL e Neon. O pacote padrão não
  usa o MySQL da InfinityFree.
- Não inclua `DATABASE_URL`, `JWT_SECRET` ou o cookie de sessão no Git.
- A URL de upstream deve usar HTTPS e permanecer fixa no `config.php`; o proxy
  não aceita hosts fornecidos na solicitação do usuário.
- O health check público da API confirma que o NestJS está respondendo; a
  conexão com o Neon é validada pelo próprio TypeORM ao atender operações.

O pacote exportado conecta as telas de login/cadastro, agenda, receitas e
despesas, contas e dívidas, metas, gráficos e perfil à API NestJS por meio do
proxy PHP. Login com Google e verificação por e-mail continuam fora do escopo
e não estão implementados.
