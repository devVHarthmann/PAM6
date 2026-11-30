# Requisitos

Este documento será refinado junto com os requisitos funcionais e não funcionais do produto.

## Requisitos técnicos iniciais

- O frontend deve ser desenvolvido em React com TypeScript.
- O backend deve ser desenvolvido em NestJS com TypeScript.
- As chamadas HTTP do frontend devem ficar centralizadas em `frontend/src/api/`.
- A API deve validar os dados de entrada e configurar CORS para o frontend local.
- Segredos e configurações locais não devem ser versionados; use `.env.example` como referência.

## Requisitos de produto pendentes

Definir fluxos da agenda, operações de compromissos, validações de domínio e persistência antes de implementar esses comportamentos.
