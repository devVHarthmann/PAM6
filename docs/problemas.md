# Problemas candidatos

> Esta lista registra hipóteses para investigação, não defeitos confirmados do sistema. Validar com o usuário real, observar os fluxos e consultar os requisitos antes de priorizar ou afirmar que um problema existe.

## Candidatos para validação

| ID | Problema/hipótese | Impacto potencial | Como validar | Prioridade inicial |
| --- | --- | --- | --- | --- |
| PC-01 | Pode ser difícil identificar rapidamente compromissos de um período específico se a visualização ou os filtros não atenderem ao fluxo do usuário. | Compromissos podem ser esquecidos ou levar mais tempo para localizar. | Entrevista e teste de tarefas com usuários; registrar tarefa, dificuldades e resultado. | A validar |
| PC-02 | O cadastro pode permitir dados incompletos ou em formatos inconsistentes se os campos e validações não estiverem definidos. | Informações pouco confiáveis e retrabalho na edição. | Definir campos obrigatórios com o usuário e testar entradas válidas e inválidas. | A validar |
| PC-03 | Compromissos com horários sobrepostos podem ser criados sem uma regra explícita para detectar ou tratar conflito. | Duplicidade de agenda e compromissos inviáveis. | Acordar a regra (incluindo duração, limites e exceções) e testar cenários representativos. | A validar |
| PC-04 | Sem persistência definida, os dados podem não estar disponíveis após reiniciar ou acessar a aplicação em outro momento/dispositivo. | Perda ou indisponibilidade dos compromissos. | Confirmar expectativa de armazenamento e executar testes de ciclo de vida depois da decisão técnica. | A validar |
| PC-05 | Sem autenticação e autorização definidas, pode não estar claro quem pode consultar ou alterar os dados. | Exposição ou alteração indevida, caso haja dados de múltiplos usuários. | Identificar perfis e limites de acesso; revisar o desenho antes de armazenar dados reais. | A validar |
| PC-06 | A interface pode não ser confortável em telas pequenas ou para navegação por teclado. | Dificuldade de uso para parte do público. | Testar tarefas em dispositivos/tamanhos distintos e verificar navegação por teclado e rótulos. | A validar |

## Registro de evidências e priorização

Para cada candidato investigado, registrar:

- **ID e descrição observável:** [PC-XX]
- **Fonte e data da evidência:** [entrevista, observação, teste ou outra fonte autorizada]
- **Usuários/fluxos afetados:** [descrição]
- **Frequência e impacto observados:** [dados, sem inventar estimativas]
- **Decisão:** [confirmado, descartado ou investigar mais]
- **Prioridade e justificativa:** [critério usado]
- **Próxima ação, responsável e prazo:** [ação] — [nome] — [data]

Não registrar nomes, contatos ou informações pessoais sem necessidade e autorização. Ao descartar uma hipótese, preservar a decisão e sua justificativa para evitar que volte ao backlog sem nova evidência.
