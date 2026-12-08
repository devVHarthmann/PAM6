# Pré-projeto

## Visão geral

Este repositório contém uma aplicação de gerenciamento financeiro e agenda
organizada como monorepo: interface web em React e API em NestJS.

## Escopo inicial

- Aplicação React servida pelo Vite.
- API REST NestJS 12 com TypeORM e PostgreSQL.
- Contas com autenticação JWT.
- Compromissos, dívidas, lançamentos financeiros e metas mensais.
- Contas e dívidas unificadas, histórico de pagamentos e geração de cobranças
  recorrentes mensais.
- Agregados mensais para uso em dashboard e gráficos.

## Decisões em aberto

- Integração do login OAuth com Google.
- Provedor e templates para confirmação de e-mail.
- Recuperação de senha e demais fluxos de conta.
