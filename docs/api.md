# API REST

Base local: `http://localhost:3000`. A API recebe e retorna JSON. Todos os
endpoints, exceto `GET /health`, `POST /auth/registrar` e `POST /auth/login`,
exigem `Authorization: Bearer <token>`.

## Autenticação

O contrato HTTP da API usa JWT Bearer nas rotas privadas. O frontend Next.js
faz as chamadas por rotas do próprio servidor e mantém o token em cookie
`HttpOnly`, sem expô-lo ao JavaScript do navegador.

### `POST /auth/registrar`

**Resposta de sucesso — `200 OK`:**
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

As rotas de listagem aceitam paginação (`page`, padrão `1`; `limit`, padrão
`20`, máximo `100`) e busca textual opcional (`q`). O formato da resposta é
`{ "data": [...], "pagination": { "page", "limit", "total", "totalPages" } }`.
Nas rotas com campos de data, `from` e `to` usam `YYYY-MM-DD` e ambos os
limites são inclusivos.

### `compromissos`

Campos: `titulo`, `descricao` (opcional), `inicio` e `fim` em formato ISO-8601.
O fim precisa ser posterior ao início.
Filtros adicionais: `status` (`agendado`, `concluido` ou `cancelado`) e
`from`/`to`, aplicados à data de início.

```json
{
  "titulo": "Consulta",
  "descricao": "Retorno anual",
  "inicio": "2026-12-10T13:00:00-03:00",
  "fim": "2026-12-10T13:45:00-03:00"
}
```

### `contas` e `dividas`

`/contas` unifica contas mensais e dívidas. `/dividas` continua disponível como
alias compatível e sempre cria/lista somente registros do tipo `divida`.

Campos: `titulo`, `descricao` (opcional), `valor` positivo com até duas casas
decimais, `vencimento` (`YYYY-MM-DD`), `categoria` (opcional) e `tipo`
(`conta` ou `divida`, padrão `conta` em `/contas`).
Filtros adicionais: `tipo`, `status` (`pendente`, `paga`, `cancelada` ou
`atrasada`), `categoria` exata e intervalo `from`/`to` sobre vencimento.

```json
{
  "titulo": "Internet",
  "valor": 119.9,
  "vencimento": "2026-12-10",
  "tipo": "conta",
  "categoria": "servicos",
  "recorrenteMensal": true,
  "recorrenciaTerminaEm": "2027-12-10"
}
```

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `status` | string | Estado da API. O valor documentado é `ok`. |

Não há parâmetros de caminho, query ou corpo para esta operação.

Até essa definição, não há rotas de compromissos publicadas neste documento como contratos implementados.

## Manutenção

Ao implementar ou alterar um endpoint, atualizar esta página junto com o código e registrar método HTTP, rota, parâmetros, corpo, respostas de sucesso e erros, além de exemplos reais validados. Não incluir segredos ou dados pessoais nos exemplos.
O status começa como `pendente`. Pagamentos são lançados no histórico; um
pagamento parcial mantém a conta pendente e, ao quitar o saldo, ela passa a
`paga`. `statusExibicao` retorna `atrasada` quando o vencimento passou sem
quitação; esse estado é calculado pela data e não armazenado como estado
permanente.

- `POST /contas/:id/pagamentos` registra pagamento integral ou parcial.
- `GET /contas/:id/pagamentos` lista o histórico de pagamentos.
- `PATCH /contas/:id/cancelar` cancela uma conta pendente.
- `PATCH /contas/:id/reativar` reativa uma conta cancelada.
- `PATCH /contas/recorrencias/:id/desativar` interrompe novas ocorrências; a
  recorrência pode ser obtida no campo `recorrencia` da conta.

Pagamento:

```json
{
  "valor": 50,
  "pagoEm": "2026-12-01T10:00:00-03:00",
  "metodo": "pix",
  "observacao": "Pagamento parcial"
}
```

Contas com `recorrenteMensal: true` geram a ocorrência do mês automaticamente.
Se o dia não existir em um mês (por exemplo, dia 31 em fevereiro), a cobrança
vence no último dia daquele mês. A geração é idempotente e retoma ocorrências
perdidas após reinício. Contas recorrentes devem ser desativadas pela rota de
recorrência, não editadas como uma ocorrência individual.

### `lancamentos`

Registra despesas e receitas para relatórios: `titulo`, `descricao` (opcional),
`valor`, `data` (`YYYY-MM-DD`), `tipo` (`despesa` ou `receita`) e `categoria`
(opcional). A listagem permite filtrar por `tipo`, `categoria` exata e
intervalo `from`/`to` sobre a data.

### `metas`

Metas mensais com `titulo`, `valorAlvo`, `ano`, `mes` (1 a 12) e `tipo`
(`limite_gastos` ou `economia`). A listagem pode filtrar por `ano`, `mes`,
`tipo` e pelo título com `q`.

### `GET /dashboard/resumo?ano=2026&mes=11`

Retorna despesas, receitas, saldo, dívidas pendentes, contas pendentes, metas
com progresso e uma série de despesas/receitas por mês no ano solicitado,
adequada para gráficos. `ano` e `mes` são opcionais e usam o período atual como
padrão. O saldo pendente considera o valor restante após pagamentos parciais.

## Alterações do banco

A nova migração renomeia `dividas` para `contas` sem descartar os registros.
Dívidas anteriores mantêm o tipo `divida`; cobranças anteriores atrasadas
continuam pendentes e são apresentadas como atrasadas pela data. Registros que
já estavam pagos recebem um pagamento histórico de compatibilidade.
Faça backup do PostgreSQL antes de aplicar a migração. Reverter essa migração
remove os novos históricos de pagamento e configurações de recorrência.

As tabelas financeiras agora validam valores positivos, status/tipos válidos e
saldo pago não superior ao valor. Pagamentos ficam em histórico próprio. O
usuário também registra status ativo, fuso horário e último acesso; compromissos
registram estado, localização e lembrete, com validação do período; metas e
lançamentos têm restrições de domínio e índices.

## Banco e configuração

O projeto está vinculado ao Neon e armazena as variáveis locais em
`.env.local` (ignorado pelo Git). Use `npm run backend:migration:run` e
`npm run backend:dev` na raiz para o `neon-env` injetar a connection string do
branch configurado. A migração usa `DATABASE_URL_UNPOOLED` (conexão direta);
o backend usa `DATABASE_URL`. Configure `JWT_SECRET` em `backend/.env`; a
aplicação não sincroniza o esquema automaticamente. Para criar migrações após
alterar entidades, execute `npm run backend:migration:generate` na raiz.

`googleId` e `emailVerificado` já fazem parte do modelo de usuário para permitir
a futura integração com Google OAuth e verificação por e-mail. Os fluxos de
OAuth, envio de e-mail e confirmação ainda não estão habilitados e exigirão
credenciais/provedor de e-mail.

## Hospedagem InfinityFree

No InfinityFree, a API compatível fica em `infinityfree/api` e usa PDO/MySQL;
ela mantém as rotas JSON descritas acima. O frontend precisa ser exportado
estaticamente, pois o plano hospeda PHP/MySQL, não o servidor Node.js do NestJS
ou do Next.js. Consulte [docs/infinityfree.md](infinityfree.md) para preparar o
pacote, importar o schema MySQL e configurar o banco. Nessa versão, a API PHP
mantém a sessão em cookie JWT `HttpOnly` e as chamadas do frontend usam esse
cookie automaticamente; o JWT não é incluído na resposta do login/cadastro.
