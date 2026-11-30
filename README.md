# Agenda

Monorepo inicial para uma aplicação de agenda, com frontend em React e backend em NestJS.

## Requisitos

- Node.js 20 ou superior
- npm

## Executar localmente

Instale as dependências em cada aplicação:

```powershell
cd backend
npm install
npm run start:dev
```

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev
```

O frontend fica disponível em `http://localhost:5173` e a API em `http://localhost:3000`. A rota `GET /health` verifica a disponibilidade do backend.

Consulte [docs/api.md](docs/api.md) para os endpoints disponíveis e planejados.
