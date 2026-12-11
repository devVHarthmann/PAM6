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

O projeto está vinculado ao Neon. A raiz contém `neon.ts`, e a connection string
fica em `.env.local`, que é ignorado pelo Git. Em um novo clone, autentique o
Neon CLI e vincule o projeto:

```powershell
neon init -y --agent vscode --org-id org-delicate-poetry-47047298 --project-id bold-cell-06616760
```

Configure o segredo JWT do backend:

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
npm install
npm --prefix backend install
npm run backend:migration:run
npm run backend:dev
```

Configure `JWT_SECRET` em `backend/.env` com um segredo aleatório de no mínimo
32 caracteres (copie `backend/.env.example` como ponto de partida); a URL do
banco é injetada pelo Neon CLI. O comando de migração usa a conexão direta
`DATABASE_URL_UNPOOLED`; o backend usa a conexão padrão para consultas.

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

Consulte [docs/api.md](docs/api.md) para os endpoints, payloads e integrações
planejadas.

## Publicar na Discloud, Render e Neon

O deploy recomendado executa o frontend Next.js como site na Discloud, a API
NestJS na Render e usa o PostgreSQL do Neon. O frontend mantém as rotas BFF que
encaminham chamadas para a Render e guardam a sessão em cookie `HttpOnly`.

1. Configure o Blueprint `render.yaml` na Render com `DATABASE_URL` pooled do
   Neon; o Blueprint gera `JWT_SECRET`.
2. Aplique as migrações do Neon usando a URL direta com
   `npm run backend:migration:run`.
3. Configure `API_PROXY_TARGET` no painel da Discloud com a URL HTTPS da API
   Render.
4. Substitua o valor de `ID` em `frontend/discloud.config` pelo subdomínio
   Discloud e envie a pasta `frontend`.

Este deploy do site exige plano Platinum ou superior na Discloud; Gold não
hospeda aplicações `TYPE=site`. Consulte [docs/discloud.md](docs/discloud.md)
para as instruções. A alternativa com frontend estático na InfinityFree
continua descrita em [docs/infinityfree.md](docs/infinityfree.md).

Não publique `DATABASE_URL`, `JWT_SECRET` nem credenciais em arquivos
versionados.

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

- Login com Google e confirmação por e-mail ainda não estão implementados.
- O deploy requer configurar manualmente `API_PROXY_TARGET` na Discloud e
  executar as migrações do Neon antes do primeiro uso.

## Documentação

- [Documentação da API](docs/api.md)
- [Requisitos](docs/requisitos.md)
- [Pré-projeto](docs/pre-projeto.md)
