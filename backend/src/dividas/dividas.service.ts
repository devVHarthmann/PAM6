import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Divida } from './divida.entity.js';
import { DividaDto } from './divida.dto.js';

@Injectable()
export class DividasService {
  constructor(
    @InjectRepository(Divida)
    private readonly repository: Repository<Divida>,
  ) {}

  listar(usuarioId: string) {
    return this.repository.find({
      where: { usuario: { id: usuarioId } },
      order: { vencimento: 'ASC' },
    });
  }

  async buscar(usuarioId: string, id: string) {
    const divida = await this.repository.findOne({
      where: { id, usuario: { id: usuarioId } },
    });
    if (!divida) throw new NotFoundException('Dívida não encontrada.');
    return divida;
  }

  criar(usuarioId: string, dto: DividaDto) {
    const divida = this.repository.create({
      ...dto,
      descricao: dto.descricao ?? null,
      valor: dto.valor.toFixed(2),
      status: dto.status ?? 'pendente',
      usuario: { id: usuarioId },
    });
    return this.repository.save(divida);
  }

  async atualizar(usuarioId: string, id: string, dto: DividaDto) {
    const divida = await this.buscar(usuarioId, id);
    divida.titulo = dto.titulo;
    divida.descricao = dto.descricao ?? null;
    divida.valor = dto.valor.toFixed(2);
    divida.vencimento = dto.vencimento;
    divida.status = dto.status ?? divida.status;
    return this.repository.save(divida);
  }

  async remover(usuarioId: string, id: string) {
    await this.repository.remove(await this.buscar(usuarioId, id));
  }
}
