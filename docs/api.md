# Contratos da API

Este documento registra os contratos confirmados da API e separa claramente o que ainda precisa ser especificado. Não representa endpoints planejados como se já estivessem implementados.

## Ambiente local

- **Base URL:** `http://localhost:3000`
- **Formato:** JSON quando houver corpo ou resposta estruturada.

## Endpoint disponível

### Verificar saúde da API

`GET /health`

Verifica se a API está em execução.

**Resposta de sucesso — `200 OK`:**

```json
{
  "status": "ok"
}
```

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `status` | string | Estado da API. O valor documentado é `ok`. |

Não há parâmetros de caminho, query ou corpo para esta operação.

## Compromissos

A estrutura do domínio está reservada em `backend/src/compromissos/`, mas as operações de compromissos ainda não têm contrato confirmado. Antes de documentar endpoints como disponíveis, definir e validar com a equipe:

- operações necessárias (por exemplo, consulta, criação, edição e remoção);
- campos obrigatórios e opcionais, tipos e formatos;
- identificadores e regras de propriedade/acesso;
- regras de validação, incluindo conflito de horário;
- códigos e formatos de erro;
- paginação, ordenação e filtros, se aplicáveis.

Até essa definição, não há rotas de compromissos publicadas neste documento como contratos implementados.

## Manutenção

Ao implementar ou alterar um endpoint, atualizar esta página junto com o código e registrar método HTTP, rota, parâmetros, corpo, respostas de sucesso e erros, além de exemplos reais validados. Não incluir segredos ou dados pessoais nos exemplos.
