import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  executeListQuery,
  inclusiveDateEnd,
} from '../common/list-query.util.js';
import { LancamentosQueryDto } from './lancamentos-query.dto.js';
import { LancamentoDto } from './lancamento.dto.js';
import { Lancamento } from './lancamento.entity.js';

@Injectable()
export class LancamentosService {
  constructor(
    @InjectRepository(Lancamento)
    private readonly repository: Repository<Lancamento>,
  ) {}

  listar(usuarioId: string, filters: LancamentosQueryDto) {
    const query = this.repository
      .createQueryBuilder('lancamento')
      .innerJoin('lancamento.usuario', 'usuario')
      .where('usuario.id = :usuarioId', { usuarioId })
      .orderBy('lancamento.data', 'DESC')
      .addOrderBy('lancamento.criadoEm', 'DESC');
    if (filters.tipo) {
      query.andWhere('lancamento.tipo = :tipo', { tipo: filters.tipo });
    }
    if (filters.categoria) {
      query.andWhere('lancamento.categoria = :categoria', {
        categoria: filters.categoria,
      });
    }
    if (filters.from) {
      query.andWhere('lancamento.data >= :from', { from: filters.from });
    }
    if (filters.to) {
      query.andWhere('lancamento.data < :to', {
        to: inclusiveDateEnd(filters.to).slice(0, 10),
      });
    }
    if (filters.q) {
      query.andWhere(
        '(lancamento.titulo ILIKE :q OR lancamento.descricao ILIKE :q)',
        { q: `%${filters.q}%` },
      );
    }
    return executeListQuery(query, filters);
  }

  async buscar(usuarioId: string, id: string) {
    const lancamento = await this.repository.findOne({
      where: { id, usuario: { id: usuarioId } },
    });
    if (!lancamento) throw new NotFoundException('Lançamento não encontrado.');
    return lancamento;
  }

  criar(usuarioId: string, dto: LancamentoDto) {
    return this.repository.save(
      this.repository.create({
        ...dto,
        descricao: dto.descricao ?? null,
        categoria: dto.categoria ?? null,
        valor: dto.valor.toFixed(2),
        usuario: { id: usuarioId },
      }),
    );
  }

  async atualizar(usuarioId: string, id: string, dto: LancamentoDto) {
    const lancamento = await this.buscar(usuarioId, id);
    lancamento.titulo = dto.titulo;
    lancamento.descricao = dto.descricao ?? null;
    lancamento.valor = dto.valor.toFixed(2);
    lancamento.data = dto.data;
    lancamento.tipo = dto.tipo;
    lancamento.categoria = dto.categoria ?? null;
    return this.repository.save(lancamento);
  }

  async remover(usuarioId: string, id: string) {
    await this.repository.remove(await this.buscar(usuarioId, id));
  }
}
