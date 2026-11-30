# Bill Manager

Monorepo inicial do Bill Manager, com frontend em React e backend em NestJS.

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

## Dados de demonstração

O dashboard, a agenda e os gastos usam dados fictícios de `frontend/src/data/dashboardData.json`. Adicionar, editar e remover registros funciona apenas no estado do frontend; as alterações são perdidas ao atualizar a página e ainda não são enviadas ao backend.

Consulte [docs/api.md](docs/api.md) para os endpoints disponíveis e planejados.
