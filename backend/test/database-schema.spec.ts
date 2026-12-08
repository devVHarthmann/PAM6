import { describe, expect, it } from '@jest/globals';
import { DataSource } from 'typeorm';
import { Compromisso } from '../src/compromissos/compromisso.entity.js';
import { Conta } from '../src/contas/conta.entity.js';
import { PagamentoConta } from '../src/contas/pagamento-conta.entity.js';
import { RecorrenciaConta } from '../src/contas/recorrencia-conta.entity.js';
import { Lancamento } from '../src/lancamentos/lancamento.entity.js';
import { MetaMensal } from '../src/metas/meta.entity.js';
import { Usuario } from '../src/usuarios/usuario.entity.js';

describe('Database entities', () => {
  it('builds PostgreSQL metadata with payment and recurrence constraints', async () => {
    const dataSource = new DataSource({
      type: 'postgres',
      database: 'pam6',
      entities: [
        Usuario,
        Compromisso,
        Conta,
        PagamentoConta,
        RecorrenciaConta,
        Lancamento,
        MetaMensal,
      ],
    });

    await dataSource.buildMetadatas();

    expect(
      dataSource.entityMetadatas.map(({ tableName }) => tableName),
    ).toEqual(
      expect.arrayContaining([
        'usuarios',
        'compromissos',
        'contas',
        'pagamentos_contas',
        'recorrencias_contas',
        'lancamentos',
        'metas_mensais',
      ]),
    );
    const contas = dataSource.entityMetadatas.find(
      ({ tableName }) => tableName === 'contas',
    );
    expect(contas?.checks.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        'CHK_contas_valor',
        'CHK_contas_valor_pago',
        'CHK_contas_status',
        'CHK_contas_tipo',
        'CHK_contas_pago_total',
      ]),
    );
    expect(
      contas?.indices.find(
        ({ name }) => name === 'UQ_contas_recorrencia_vencimento',
      )?.isUnique,
    ).toBe(true);
  });
});
