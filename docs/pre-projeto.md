# Pré-projeto — Aplicação de agenda

> **Status:** proposta inicial sujeita a validação com o usuário real e com a equipe. Substitua os campos entre colchetes após a definição.

## Identificação
Este repositório contém uma aplicação de gerenciamento financeiro e agenda
organizada como monorepo: interface web em React e API em NestJS.

- **Projeto:** [nome do projeto]
- **Equipe/turma:** [equipe ou turma]
- **Responsável pelo produto:** [nome]
- **Data e versão:** [data] — [versão]
- **Usuário real/representante:** [nome ou perfil, mediante autorização]

## Contexto e problema
- Aplicação React servida pelo Vite.
- API REST NestJS 12 com TypeORM e PostgreSQL.
- Contas com autenticação JWT.
- Compromissos, dívidas, lançamentos financeiros e metas mensais.
- Contas e dívidas unificadas, histórico de pagamentos e geração de cobranças
  recorrentes mensais.
- Agregados mensais para uso em dashboard e gráficos.

A proposta é desenvolver uma aplicação web de agenda. O repositório já contém a estrutura inicial de um monorepo com interface React e API NestJS, além de um endpoint de saúde. Ainda é necessário conversar com o usuário real para confirmar como ele organiza compromissos, quais dificuldades enfrenta e quais informações são indispensáveis.

**Problema a validar:** [descrever com evidências a dificuldade do público-alvo, sem presumir que a solução proposta já foi validada].

## Justificativa

Uma agenda digital pode centralizar compromissos e facilitar sua consulta e organização. O valor esperado, os usuários prioritários e os critérios de sucesso devem ser confirmados com entrevistas, observação ou outra forma de pesquisa apropriada.

## Objetivos

### Objetivo geral

Construir e validar uma aplicação web de agenda que atenda às necessidades prioritárias identificadas junto ao usuário real.

### Objetivos específicos

- Levantar requisitos e fluxos prioritários com o usuário.
- Definir e documentar o modelo de dados e as regras de negócio.
- Disponibilizar uma interface responsiva para os fluxos aprovados.
- Implementar e documentar os contratos da API correspondentes ao escopo acordado.
- Testar os fluxos essenciais e registrar resultados e limitações.

## Público e envolvidos

- **Público-alvo:** [perfil dos usuários]
- **Usuário real/representante:** [perfil ou identificação autorizada]
- **Equipe do projeto:** consulte [equipe.md](equipe.md).
- **Partes interessadas adicionais:** [nomes ou papéis].

## Escopo proposto para o MVP

O MVP deve ser fechado com o Product Owner após validação com o usuário. Ponto de partida para discussão:

- visualizar a agenda e os compromissos;
- cadastrar, consultar, editar e remover compromissos, se esses fluxos forem confirmados;
- validar dados e impedir conflito de horário conforme regra acordada;
- oferecer navegação e formulários utilizáveis em telas de diferentes tamanhos;
- fornecer uma API para os fluxos efetivamente incluídos no MVP.

**Critérios de aceite do MVP:** [listar critérios observáveis, mensuráveis e aprovados pelo usuário].

## Fora do escopo inicial

A confirmar pela equipe. Possíveis itens a deixar para depois do MVP: integrações externas, notificações, recorrência avançada e funcionalidades não validadas pelo usuário. Não tratar esses itens como compromisso de entrega.

## Requisitos e restrições técnicas iniciais

- Frontend: React com TypeScript, servido pelo Vite.
- Backend: NestJS com TypeScript.
- Chamadas HTTP do frontend centralizadas em `frontend/src/api/`.
- Validar entradas da API e configurar CORS para os ambientes necessários.
- Não versionar segredos; usar arquivos de exemplo para documentar variáveis.
- Persistência, autenticação, autorização e estratégia de implantação: [decisão e responsável].

## Premissas, dependências e riscos

| Tipo | Item | Ação/validação | Responsável |
| --- | --- | --- | --- |
| Premissa | O usuário real estará disponível para validar requisitos e protótipos. | Confirmar agenda e canal de contato. | [nome] |
| Dependência | Regras de compromisso e conflito de horário precisam ser acordadas. | Registrar exemplos e critérios de aceite. | [nome] |
| Risco | Construir funcionalidades sem validar a necessidade. | Revisar prioridades com o usuário a cada marco. | [nome] |
| Risco | Escopo crescer além do tempo disponível. | Proteger o MVP e negociar mudanças no Kanban. | [nome] |
| Em aberto | Persistência, autenticação e autorização. | Comparar opções e registrar decisão. | [nome] |

## Marcos e validação

| Marco | Entrega/resultado esperado | Data | Responsável | Situação |
| --- | --- | --- | --- | --- |
| Início | Alinhamento de objetivo, usuários e escopo inicial. | [data] | [nome] | [status] |
| Requisitos | Requisitos, casos de uso e critérios de aceite validados. | [data] | [nome] | [status] |
| MVP | Fluxos prioritários implementados e testados. | [data] | [nome] | [status] |
| Encerramento | Demonstração, avaliação e relatório. | [data] | [nome] | [status] |

## Critérios de sucesso

- [Fluxos prioritários concluídos e demonstráveis.]
- [Testes definidos para o MVP executados com resultado registrado.]
- [Feedback do usuário real coletado e consolidado.]
- [Documentação e apresentação entregues.]

## Decisões pendentes

- Problema e público-alvo confirmados com evidências.
- Campos, estados e regras de negócio dos compromissos.
- Tratamento de conflito de horário e fuso horário.
- Persistência, autenticação e autorização.
- Critérios de aceite, datas dos marcos e plano de implantação.
- Integração do login OAuth com Google.
- Provedor e templates para confirmação de e-mail.
- Recuperação de senha e demais fluxos de conta.
