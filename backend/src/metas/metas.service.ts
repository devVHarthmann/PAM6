import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetaDto } from './meta.dto.js';
import { MetaMensal } from './meta.entity.js';

@Injectable()
export class MetasService {
  constructor(
    @InjectRepository(MetaMensal)
    private readonly repository: Repository<MetaMensal>,
  ) {}

  listar(usuarioId: string) {
    return this.repository.find({
      where: { usuario: { id: usuarioId } },
      order: { ano: 'DESC', mes: 'DESC', criadoEm: 'DESC' },
    });
  }

  async buscar(usuarioId: string, id: string) {
    const meta = await this.repository.findOne({
      where: { id, usuario: { id: usuarioId } },
    });
    if (!meta) throw new NotFoundException('Meta mensal não encontrada.');
    return meta;
  }

  criar(usuarioId: string, dto: MetaDto) {
    const meta = this.repository.create({
      ...dto,
      valorAlvo: dto.valorAlvo.toFixed(2),
      usuario: { id: usuarioId },
    });
    return this.repository.save(meta);
  }

  async atualizar(usuarioId: string, id: string, dto: MetaDto) {
    const meta = await this.buscar(usuarioId, id);
    meta.titulo = dto.titulo;
    meta.valorAlvo = dto.valorAlvo.toFixed(2);
    meta.ano = dto.ano;
    meta.mes = dto.mes;
    meta.tipo = dto.tipo;
    return this.repository.save(meta);
  }

  async remover(usuarioId: string, id: string) {
    await this.repository.remove(await this.buscar(usuarioId, id));
  }
}
