import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, jest } from '@jest/globals';
import { DataSource, Repository } from 'typeorm';
import { Conta, StatusConta } from '../src/contas/conta.entity.js';
import { PagamentoContaDto } from '../src/contas/conta.dto.js';
import { ContasService } from '../src/contas/contas.service.js';
import { PagamentoConta } from '../src/contas/pagamento-conta.entity.js';
import { RecorrenciaConta } from '../src/contas/recorrencia-conta.entity.js';
import {
  calcularProximoVencimento,
  paraCentavos,
} from '../src/contas/contas.service.js';

describe('Monthly account recurrence', () => {
  it('clamps a month-end due date and restores it in longer months', () => {
    expect(calcularProximoVencimento('2028-01-31', 31)).toBe('2028-02-29');
    expect(calcularProximoVencimento('2028-02-29', 31)).toBe('2028-03-31');
  });

  it('converts money values to integer cents for payment arithmetic', () => {
    expect(paraCentavos('12.34')).toBe(1234);
    expect(paraCentavos(0.1) + paraCentavos(0.2)).toBe(30);
  });
});

describe('Account payment tracking', () => {
  function criarService(conta: Conta) {
    const contasRepository = {
      findOne: jest.fn(async () => conta),
      save: jest.fn(async (value: Conta) => value),
    };
    const pagamentosRepository = {
      create: jest.fn((value: Partial<PagamentoConta>) => value),
      save: jest.fn(async (value: Partial<PagamentoConta>) => value),
    };
    const recorrenciasRepository = {};
    const manager = {
      getRepository: (entity: typeof Conta | typeof PagamentoConta) =>
        entity === Conta ? contasRepository : pagamentosRepository,
    };
    const dataSource = {
      transaction: async <T>(callback: (value: typeof manager) => Promise<T>) =>
        callback(manager),
    };
    return {
      service: new ContasService(
        contasRepository as unknown as Repository<Conta>,
        pagamentosRepository as unknown as Repository<PagamentoConta>,
        recorrenciasRepository as Repository<RecorrenciaConta>,
        dataSource as unknown as DataSource,
      ),
      contasRepository,
      pagamentosRepository,
    };
  }

  it('keeps partial payments pending and marks a fully paid account', async () => {
    const conta = {
      id: 'conta-id',
      valor: '100.00',
      valorPago: '0.00',
      status: StatusConta.PENDENTE,
      vencimento: '2099-12-31',
      usuario: { id: 'usuario-id' },
    } as Conta;
    const { service, contasRepository, pagamentosRepository } =
      criarService(conta);

    await service.registrarPagamento('usuario-id', 'conta-id', {
      valor: 40,
    });
    expect(conta.valorPago).toBe('40.00');
    expect(conta.status).toBe(StatusConta.PENDENTE);

    const result = await service.registrarPagamento('usuario-id', 'conta-id', {
      valor: 60,
    });
    expect(conta.valorPago).toBe('100.00');
    expect(conta.status).toBe(StatusConta.PAGA);
    expect(conta.pagoEm).toBeInstanceOf(Date);
    expect(pagamentosRepository.save).toHaveBeenCalledTimes(2);
    expect(contasRepository.save).toHaveBeenCalledTimes(2);
    expect(result.conta.status).toBe(StatusConta.PAGA);
  });

  it('rejects payments that exceed the remaining balance', async () => {
    const conta = {
      id: 'conta-id',
      valor: '100.00',
      valorPago: '75.00',
      status: StatusConta.PENDENTE,
      vencimento: '2099-12-31',
      usuario: { id: 'usuario-id' },
    } as Conta;
    const { service, pagamentosRepository } = criarService(conta);
    const pagamento: PagamentoContaDto = { valor: 25.01 };

    await expect(
      service.registrarPagamento('usuario-id', 'conta-id', pagamento),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(pagamentosRepository.save).not.toHaveBeenCalled();
  });
});
