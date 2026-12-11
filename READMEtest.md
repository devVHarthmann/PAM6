# Relatório final de testes e regressão

**Data:** 11/12/2026  
**Projeto:** PAM6-main  
**Ambiente:** Windows, Node.js 26.15.0, npm 11.21.3

## Resultado executivo

A bateria final terminou sem falhas de código ou testes:

- Backend — lint: **passou** (`exit 0`)
- Backend — build NestJS: **passou** (`exit 0`)
- Backend — testes unitários/regressivos: **4 suites e 8 testes aprovados**
- Backend — testes E2E: **1 suite e 1 teste aprovado**
- Frontend — build Next.js: **passou** (`exit 0`), incluindo lint e validação de tipos
- Diagnósticos do editor/VS Code: **nenhum erro encontrado**
- Frontend — auditoria de produção: **0 vulnerabilidades**
- Backend — auditoria de produção: **3 vulnerabilidades moderadas** em dependências transitivas

## Bateria executada

| Etapa | Resultado | Evidência |
|---|---:|---|
| Instalação backend (`npm ci`) | Passou | `test-evidence/backend-npm-ci.log` |
| Lint backend | Passou | `test-evidence/backend-lint.log` |
| Build backend | Passou | `test-evidence/backend-build.log` |
| Testes backend unitários/regressivos | 4/4 suites, 8/8 testes | `test-evidence/backend-unit.log` |
| Testes backend E2E | 1/1 suite, 1/1 teste | `test-evidence/backend-e2e.log` |
| Instalação frontend (`npm ci`) | Passou | `test-evidence/frontend-npm-ci.log` |
| Build frontend | Passou | `test-evidence/frontend-build.log` |

## Detalhamento dos erros e riscos encontrados

### 1. Nenhum erro funcional ou de compilação

Não foram encontrados erros que impeçam o build, o lint ou os testes. Todas as suites de teste executadas passaram.

### 2. Vulnerabilidades moderadas no backend em produção

A auditoria de produção encontrou 3 vulnerabilidades moderadas, todas ligadas à cadeia TypeORM -> glob -> minimatch:

- `glob <= 14.0.5`: evasão de cancelamento e bypass de padrões `ignore`.
- `minimatch 7.0.0 - 11.0.7`: potencial DoS por amplificação de `globparts` e comportamento inseguro de escape.
- Pacote afetado: `typeorm 0.3.18-dev.022d2b5 - 0.3.31`.

A correção automática sugerida pelo npm exige `npm audit fix --force` e poderia instalar TypeORM `1.1.4`, representando uma atualização incompatível. Portanto, não foi aplicada automaticamente nesta bateria.

### 3. Vulnerabilidades totais reportadas na instalação do backend

O `npm ci` completo informou 22 vulnerabilidades no grafo instalado: 21 moderadas e 1 baixa. A auditoria filtrada para dependências de produção informou 3 moderadas, indicando que parte delas está em dependências de desenvolvimento ou ferramentas transitivas.

### 4. Avisos de dependências e runtime

Os seguintes avisos não causaram falha, mas devem ser considerados:

- `inflight@1.0.6` está depreciado e possui vazamento de memória conhecido.
- `glob@7.2.3` e `glob@10.5.0` estão depreciados e têm vulnerabilidades conhecidas em versões antigas.
- `eslint@9.39.5` foi indicado como versão não suportada pelo aviso da própria dependência.
- Node.js mostrou `ExperimentalWarning: VM Modules is an experimental feature` durante os testes Jest ESM do backend. O teste prosseguiu normalmente.
- npm anunciou uma versão mais nova disponível; isso não afeta o resultado dos testes.

### 5. Erro de ambiente encontrado na primeira tentativa frontend

Na primeira compilação do frontend, o diretório `node_modules` ainda não existia e o executável `next` não foi encontrado. Isso foi um problema de preparação do ambiente, não do código-fonte. Depois de executar `npm ci` no frontend, o build passou integralmente.

## Evidências detalhadas

### Backend

- Lint: sem diagnósticos, saída vazia além do script, `exit 0`.
- Build: NestJS terminou com `exit 0`.
- Unitários: `PASS test/contas.service.spec.ts`, `PASS test/auth.service.spec.ts`, `PASS test/database-schema.spec.ts` e `PASS test/compromissos.e2e-spec.ts`.
- E2E: teste `Health (e2e) — returns the API health status` aprovado em aproximadamente 36 ms.

### Frontend

- Versão exibida pelo build: Next.js `15.5.29`.
- Compilação otimizada concluída.
- Lint e validação de tipos concluídos.
- Coleta de dados de página concluída.
- 9 páginas estáticas geradas.
- Rotas principais validadas: `/`, `/login`, `/register` e rotas de API.
- Build registrado com `FRONTEND_BUILD_EXIT=0`.

## Comandos da bateria

```powershell
# Backend
npm ci
npm run lint
npm run build
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm audit --omit=dev

# Frontend
npm ci
npm run build
npm audit --omit=dev
```

## Conclusão

O código atual está compilando e aprovado nos testes disponíveis. Não foram encontrados erros de lint, TypeScript, build ou testes. Os únicos riscos observados são de segurança/dependências no backend e avisos de pacotes depreciados; para uma correção segura, recomenda-se atualizar o TypeORM em uma mudança planejada e compatibilidade testada, em vez de aplicar `npm audit fix --force` diretamente.
