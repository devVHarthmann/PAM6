# Bill Manager

Monorepo inicial do Bill Manager, com frontend em Next.js e backend em NestJS.

## Requisitos

- Node.js 22.22.3+, 24.15+ ou 26+ (requisitos do NestJS 12)
- npm
- PostgreSQL

## Preparar o banco de dados

O projeto está vinculado ao Neon. A raiz contém `neon.ts`, e a connection string
fica em `.env.local`, que é ignorado pelo Git. Os comandos `npm run backend:*`
usam `neon-env` para injetar a URL do branch Neon selecionado sem expor o segredo
no código. Em um novo clone, autentique o Neon CLI e vincule o projeto com:

```powershell
neon init -y --agent vscode --org-id org-delicate-poetry-47047298 --project-id bold-cell-06616760
```

## Executar o backend

```powershell
npm install
npm --prefix backend install
npm run backend:migration:run
npm run backend:dev
```

Configure `JWT_SECRET` em `backend/.env` com um segredo aleatório de no mínimo
32 caracteres (copie `backend/.env.example` como ponto de partida); a URL do
banco é injetada pelo Neon CLI. O comando de migração usa a conexão direta
`DATABASE_URL_UNPOOLED`; o backend usa a conexão padrão para consultas.

## Executar o frontend

```powershell
cd frontend
npm install
npm run dev
```

O frontend fica disponível em `http://localhost:5173` e a API em
`http://localhost:3000`. A rota pública `GET /health` verifica a disponibilidade
do backend. Para os endpoints protegidos, obtenha um token usando
`POST /auth/registrar` ou `POST /auth/login` e envie
`Authorization: Bearer <token>`.
O frontend Next.js fica disponível em `http://localhost:5173` e a API NestJS em `http://localhost:3000`. A rota `GET /health` verifica a disponibilidade do backend; o Next.js encaminha essa rota para a API durante o desenvolvimento.

## Dados de demonstração

O dashboard, a agenda e os gastos usam dados fictícios de `frontend/src/data/dashboardData.json`. Adicionar, editar e remover registros funciona apenas no estado do frontend; as alterações são perdidas ao atualizar a página e ainda não são enviadas ao backend.

Consulte [docs/api.md](docs/api.md) para os endpoints, payloads e integrações
planejadas.

## Publicar no InfinityFree

O InfinityFree oferece hospedagem PHP/MySQL, então a publicação usa o frontend
Next.js exportado como arquivos estáticos e a API PHP/MySQL em
`infinityfree/api`. O backend NestJS + PostgreSQL/Neon permanece disponível
para desenvolvimento; a hospedagem PHP não executa Node.js nem conecta a API
PHP ao banco Neon.

1. Instale as dependências em `frontend` com `npm install`.
2. Na raiz, execute `npm run infinityfree:build`.
3. Crie um banco MySQL no painel InfinityFree e importe
   `infinityfree/database/schema.sql` pelo phpMyAdmin.
4. No pacote gerado em `dist/infinityfree/api`, copie
   `config.example.php` para `config.php` e configure os dados do banco e uma
   chave aleatória JWT com pelo menos 32 caracteres.
5. Envie o conteúdo de `dist/infinityfree` para `htdocs` pelo FTP/File Manager.
   Não publique o `config.php` no Git nem o compartilhe.

O build não inclui credenciais nem migra automaticamente dados do PostgreSQL
no Neon. As credenciais do MySQL só ficam no `config.php` local da hospedagem.
Consulte [docs/infinityfree.md](docs/infinityfree.md) para detalhes e validação.
