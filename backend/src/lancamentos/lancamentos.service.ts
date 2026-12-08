import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LancamentoDto } from './lancamento.dto.js';
import { Lancamento } from './lancamento.entity.js';

@Injectable()
export class LancamentosService {
  constructor(
    @InjectRepository(Lancamento)
    private readonly repository: Repository<Lancamento>,
  ) {}

  listar(usuarioId: string) {
    return this.repository.find({
      where: { usuario: { id: usuarioId } },
      order: { data: 'DESC', criadoEm: 'DESC' },
    });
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
