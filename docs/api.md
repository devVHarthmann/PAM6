# API REST

Base local: `http://localhost:3000`. A API recebe e retorna JSON. Todos os
endpoints, exceto `GET /health`, `POST /auth/registrar` e `POST /auth/login`,
exigem `Authorization: Bearer <token>`.

## Autenticação

### `POST /auth/registrar`

```json
{
  "username": "maria.silva",
  "nome": "Maria Silva",
  "email": "maria@example.com",
  "telefone": "+5511999999999",
  "password": "uma-senha-com-10-ou-mais"
}
```

Cria a conta e retorna `accessToken` e dados públicos do usuário. A senha é
armazenada usando scrypt; o token JWT é obrigatório nas rotas privadas.

### `POST /auth/login`

```json
{ "email": "maria@example.com", "password": "uma-senha-com-10-ou-mais" }
```

### `GET /usuarios/me`

Retorna o perfil da conta autenticada.

## Recursos do usuário

Os seguintes recursos têm operações `GET` (lista e `/:id`), `POST`, `PUT /:id`
e `DELETE /:id`. Os registros são automaticamente associados ao usuário do
token; não envie `usuarioId`.

### `compromissos`

Campos: `titulo`, `descricao` (opcional), `inicio` e `fim` em formato ISO-8601.
O fim precisa ser posterior ao início.

```json
{
  "titulo": "Consulta",
  "descricao": "Retorno anual",
  "inicio": "2026-12-10T13:00:00-03:00",
  "fim": "2026-12-10T13:45:00-03:00"
}
```

### `dividas`

Campos: `titulo`, `descricao` (opcional), `valor` positivo com até duas casas
decimais, `vencimento` (`YYYY-MM-DD`) e `status` opcional (`pendente`, `paga`
ou `atrasada`).

### `lancamentos`

Registra despesas e receitas para relatórios: `titulo`, `descricao` (opcional),
`valor`, `data` (`YYYY-MM-DD`), `tipo` (`despesa` ou `receita`) e `categoria`
(opcional).

### `metas`

Metas mensais com `titulo`, `valorAlvo`, `ano`, `mes` (1 a 12) e `tipo`
(`limite_gastos` ou `economia`).

### `GET /dashboard/resumo?ano=2026&mes=11`

Retorna despesas, receitas, saldo e dívidas pendentes do usuário, metas do mês
e uma série de despesas/receitas por mês no ano solicitado, adequada para
gráficos. `ano` e `mes` são opcionais e usam o período atual como padrão.

## Banco e configuração

Configure `DATABASE_URL` e `JWT_SECRET` no `backend/.env`. A aplicação não
sincroniza o esquema automaticamente; aplique migrações com `npm run
migration:run`. Para criar uma migração após alterar entidades, use
`npm run migration:generate`.

`googleId` e `emailVerificado` já fazem parte do modelo de usuário para permitir
a futura integração com Google OAuth e verificação por e-mail. Os fluxos de
OAuth, envio de e-mail e confirmação ainda não estão habilitados e exigirão
credenciais/provedor de e-mail.
