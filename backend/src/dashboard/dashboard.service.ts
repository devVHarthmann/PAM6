import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conta, TipoConta } from '../contas/conta.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Lancamento)
    private readonly lancamentos: Repository<Lancamento>,
    @InjectRepository(Conta)
    private readonly contas: Repository<Conta>,
    @InjectRepository(MetaMensal)
    private readonly metas: Repository<MetaMensal>,
  ) {}

  async resumo(usuarioId: string, ano: number, mes: number) {
    if (!Number.isInteger(ano) || ano < 2000 || ano > 9999) {
      throw new BadRequestException('O ano deve estar entre 2000 e 9999.');
    }
    if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
      throw new BadRequestException('O mês deve estar entre 1 e 12.');
    }

    const inicioAno = `${ano}-01-01`;
    const inicioProximoAno = `${ano + 1}-01-01`;
    const serieRaw = await this.lancamentos
      .createQueryBuilder('lancamento')
      .select("TO_CHAR(DATE_TRUNC('month', lancamento.data), 'YYYY-MM')", 'mes')
      .addSelect(
        "COALESCE(SUM(CASE WHEN lancamento.tipo = 'despesa' THEN lancamento.valor ELSE 0 END), 0)",
        'despesas',
      )
      .addSelect(
        "COALESCE(SUM(CASE WHEN lancamento.tipo = 'receita' THEN lancamento.valor ELSE 0 END), 0)",
        'receitas',
      )
      .innerJoin('lancamento.usuario', 'usuario')
      .where('usuario.id = :usuarioId', { usuarioId })
      .andWhere('lancamento.data >= :inicioAno', { inicioAno })
      .andWhere('lancamento.data < :inicioProximoAno', { inicioProximoAno })
      .groupBy("DATE_TRUNC('month', lancamento.data)")
      .orderBy("DATE_TRUNC('month', lancamento.data)", 'ASC')
      .getRawMany<{ mes: string; despesas: string; receitas: string }>();

    const serieMensal = Array.from({ length: 12 }, (_, index) => {
      const numeroMes = index + 1;
      const referencia = `${ano}-${String(numeroMes).padStart(2, '0')}`;
      const registro = serieRaw.find((item) => item.mes === referencia);
      return {
        mes: referencia,
        despesas: Number(registro?.despesas ?? 0),
        receitas: Number(registro?.receitas ?? 0),
      };
    });
    const atual = serieMensal[mes - 1];
    const [metas, saldoContasRaw] = await Promise.all([
      this.metas.find({
        where: { usuario: { id: usuarioId }, ano, mes },
        order: { criadoEm: 'ASC' },
      }),
      this.contas
        .createQueryBuilder('conta')
        .select('conta.tipo', 'tipo')
        .addSelect('COALESCE(SUM(conta.valor - conta.valorPago), 0)', 'total')
        .innerJoin('conta.usuario', 'usuario')
        .where('usuario.id = :usuarioId', { usuarioId })
        .andWhere("conta.status = 'pendente'")
        .groupBy('conta.tipo')
        .getRawMany<{ tipo: TipoConta; total: string }>(),
    ]);
    const pendencias = Object.fromEntries(
      saldoContasRaw.map(({ tipo, total }) => [tipo, Number(total)]),
    ) as Record<TipoConta, number>;

    return {
      ano,
      mes,
      despesas: atual.despesas,
      receitas: atual.receitas,
      saldo: atual.receitas - atual.despesas,
      dividasPendentes: pendencias[TipoConta.DIVIDA] ?? 0,
      contasPendentes: pendencias[TipoConta.CONTA] ?? 0,
      metas: metas.map((meta) => {
        const valorAlvo = Number(meta.valorAlvo);
        const progresso =
          meta.tipo === 'limite_gastos'
            ? atual.despesas
            : Math.max(atual.receitas - atual.despesas, 0);
        return {
          id: meta.id,
          titulo: meta.titulo,
          tipo: meta.tipo,
          valorAlvo,
          progresso,
          restante: Math.max(valorAlvo - progresso, 0),
          percentual: (progresso / valorAlvo) * 100,
        };
      }),
      serieMensal,
    };
  }
}
