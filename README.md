# Bill Manager

Monorepo inicial do Bill Manager, com frontend em Next.js e backend em NestJS.

## Requisitos

- Node.js 22.22.3+, 24.15+ ou 26+ (requisitos do NestJS 12)
- npm
- PostgreSQL

## Preparar o banco de dados

O projeto está configurado para usar PostgreSQL no Neon. O CLI grava as
variáveis de conexão no `.env.local` da raiz; o backend carrega esse arquivo
automaticamente. A aplicação usa `DATABASE_URL` (pooler), enquanto as
migrations preferem `DATABASE_URL_UNPOOLED` (conexão direta).

## Executar o backend

```powershell
cd backend
npm install
# Revise a branch/banco de destino antes de executar migrations
npm run migration:run
npm run start:dev
```

Configure `JWT_SECRET` no ambiente do backend com um segredo aleatório de no
mínimo 32 caracteres. Não compartilhe nem versione arquivos de ambiente ou
segredos.

## Executar o frontend

```powershell
cd frontend
npm install
npm run dev
```

O frontend Next.js fica disponível em `http://localhost:5173` e a API NestJS em
`http://localhost:3000`. O Next.js encaminha `GET /health` e as chamadas da
interface à API; por padrão, o backend fica em `http://localhost:3000`. Para
usar outra URL, configure `API_PROXY_TARGET` no ambiente do frontend.

O cadastro e o login criam uma sessão em cookie `HttpOnly`; o JWT não fica
acessível ao JavaScript do navegador. As rotas privadas do backend continuam
exigindo `Authorization: Bearer <token>`, enviado pelo servidor Next.js. Não
exponha `JWT_SECRET` nem `DATABASE_URL` no ambiente do frontend.

Dashboard, agenda, despesas, receitas, contas/dívidas, histórico de pagamentos,
metas, gráficos e perfil consomem os endpoints autenticados; as alterações são
persistidas pela API.

Consulte [docs/api.md](docs/api.md) para os endpoints e payloads.
