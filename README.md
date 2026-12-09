# PAM6

PAM6 é um sistema de gerenciamento financeiro pessoal com uma interface web em Next.js e uma API em NestJS. O projeto permite organizar contas, pagamentos, compromissos, lançamentos, metas e visualizar informações financeiras em um dashboard.

## Funcionalidades

- Cadastro e autenticação de usuários com JWT
- Gerenciamento de contas mensais e dívidas
- Registro de pagamentos parciais e integrais
- Controle de despesas e receitas
- Gerenciamento de compromissos
- Metas financeiras mensais
- Dashboard com resumo financeiro por período
- Suporte a temas claro e escuro

## Tecnologias

### Frontend

- Next.js 15
- React 18
- TypeScript
- CSS

### Backend

- NestJS 12
- TypeScript
- TypeORM
- PostgreSQL
- JWT
- Jest

## Estrutura do projeto

```text
PAM6/
├── frontend/       Aplicação web em Next.js e React
├── backend/        API REST em NestJS
└── docs/           Documentação técnica e acadêmica
```

### Frontend

```text
frontend/
├── app/            Rotas e layout da aplicação Next.js
├── src/
│   ├── App.tsx     Composição das telas e estado principal
│   ├── api/        Integrações com a API
│   ├── components/ Componentes reutilizáveis
│   ├── css/        Folhas de estilo
│   ├── data/       Dados iniciais e demonstração
│   └── types/      Tipos TypeScript
└── package.json
```

### Backend

```text
backend/
├── src/
│   ├── auth/        Registro, login e autenticação JWT
│   ├── usuarios/    Perfil e dados do usuário
│   ├── contas/      Contas, dívidas e pagamentos
│   ├── lancamentos/ Despesas e receitas
│   ├── compromissos/Compromissos e agenda
│   ├── metas/       Metas financeiras
│   ├── dashboard/   Resumos e dados consolidados
│   ├── database/    DataSource e migrações
│   └── app.module.ts Configuração dos módulos
└── package.json
```

## Pré-requisitos

- Node.js 22.22.3, 24.15+ ou 26+
- npm
- PostgreSQL

## Configuração

Clone o repositório e acesse sua pasta:

```powershell
git clone https://github.com/devVHarthmann/PAM6.git
cd PAM6
```

Crie o banco PostgreSQL `pam6` e configure o backend:

```powershell
cd backend
Copy-Item .env.example .env
```

No arquivo `backend/.env`, ajuste:

```env
PORT=3000
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pam6
JWT_SECRET=substitua-por-um-segredo-longo-e-aleatorio
JWT_EXPIRES_IN_SECONDS=86400
```

## Executando o projeto

### Backend

```powershell
cd backend
npm install
# Revise a branch/banco de destino antes de executar migrations
npm run migration:run
npm run start:dev
```

A API será iniciada em `http://localhost:3000`.

### Frontend

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev
```

A interface será iniciada em `http://localhost:5173`.

## Endpoints principais

- `GET /health` — verifica o estado da API
- `POST /auth/register` — cria uma conta
- `POST /auth/login` — autentica o usuário
- `GET /usuarios/me` — retorna o perfil autenticado
- `GET|POST /contas` — lista ou cria contas
- `GET|POST /lancamentos` — lista ou cria despesas e receitas
- `GET|POST /metas` — lista ou cria metas
- `GET|POST /compromissos` — lista ou cria compromissos
- `GET /dashboard/resumo` — retorna o resumo financeiro

Os endpoints protegidos exigem o cabeçalho:

```http
Authorization: Bearer <token>
```

Consulte a documentação detalhada em [docs/api.md](docs/api.md).

## Testes do backend

```powershell
cd backend
npm test
npm run test:e2e
```

## Limitações atuais

- Parte das telas do frontend utiliza dados locais em `frontend/src/data/dashboardData.json`.
- Alterações realizadas no frontend não são enviadas automaticamente ao backend.
- Recursos de OAuth e confirmação por e-mail estão previstos na documentação técnica, mas ainda não possuem credenciais ou fluxo completo implementado neste estado do projeto.

## Documentação

- [Documentação da API](docs/api.md)
- [Requisitos](docs/requisitos.md)
- [Pré-projeto](docs/pre-projeto.md)
