# Gerenciador financeiro e agenda

Monorepo para um gerenciador de gastos e metas mensais, com agenda, dívidas,
API em NestJS e interface React.

## Requisitos

- Node.js 22.22.3+, 24.15+ ou 26+ (requisitos do NestJS 12)
- npm
- PostgreSQL

## Preparar o banco de dados

Crie o banco PostgreSQL `pam6` (ou ajuste `DATABASE_URL` no ambiente). A
migração inicial cria as tabelas e índices do sistema.

## Executar o backend

```powershell
cd backend
npm install
npm run migration:run
npm run start:dev
```

Antes de executar, copie `backend/.env.example` para `backend/.env` e ajuste
`DATABASE_URL` e `JWT_SECRET` (use um segredo aleatório com no mínimo 32
caracteres).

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

Consulte [docs/api.md](docs/api.md) para os endpoints, payloads e integrações
planejadas.
