# Requisitos

## Requisitos técnicos iniciais

- O frontend deve ser desenvolvido em React com TypeScript.
- O backend deve usar NestJS 12, TypeScript, API REST JSON e TypeORM.
- O banco de dados deve ser PostgreSQL, alterado por migrações TypeORM.
- As chamadas HTTP do frontend devem ficar centralizadas em `frontend/src/api/`.
- A API deve validar os dados de entrada e configurar CORS para o frontend local.
- Segredos e configurações locais não devem ser versionados; use `.env.example` como referência.

## Requisitos iniciais do produto

- Contas com nome de usuário, nome, e-mail, telefone e senha armazenada com hash.
- Compromissos vinculados à conta, com início e fim.
- Dívidas com valor, vencimento e status.
- Contas a pagar e dívidas unificadas por tipo, com pagamentos parciais,
  histórico de pagamentos e recorrência mensal.
- Lançamentos de despesas e receitas categorizados e datados.
- Metas mensais para limite de gastos ou economia.
- Resumo mensal e série anual para dashboard e gráficos, sempre isolados por conta.
- Autenticação por token JWT nas rotas privadas.
- Estado ativo, fuso horário e último acesso para administrar contas de usuário.

Google OAuth e verificação de e-mail fazem parte da evolução planejada; ainda
precisam de credenciais e configuração de provedor de envio.
