import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Divida } from '../dividas/divida.entity.js';
import { Lancamento } from '../lancamentos/lancamento.entity.js';
import { MetaMensal } from '../metas/meta.entity.js';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Lancamento)
    private readonly lancamentos: Repository<Lancamento>,
    @InjectRepository(Divida)
    private readonly dividas: Repository<Divida>,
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
    const [metas, dividasRaw] = await Promise.all([
      this.metas.find({
        where: { usuario: { id: usuarioId }, ano, mes },
        order: { criadoEm: 'ASC' },
      }),
      this.dividas
        .createQueryBuilder('divida')
        .select('COALESCE(SUM(divida.valor), 0)', 'total')
        .innerJoin('divida.usuario', 'usuario')
        .where('usuario.id = :usuarioId', { usuarioId })
        .andWhere("divida.status <> 'paga'")
        .getRawOne<{ total: string }>(),
    ]);

    return {
      ano,
      mes,
      despesas: atual.despesas,
      receitas: atual.receitas,
      saldo: atual.receitas - atual.despesas,
      dividasPendentes: Number(dividasRaw?.total ?? 0),
      metas: metas.map((meta) => ({
        id: meta.id,
        titulo: meta.titulo,
        tipo: meta.tipo,
        valorAlvo: Number(meta.valorAlvo),
      })),
      serieMensal,
    };
  }
}
