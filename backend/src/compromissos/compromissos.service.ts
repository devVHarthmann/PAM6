import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  executeListQuery,
  inclusiveDateEnd,
} from '../common/list-query.util.js';
import { CompromissosQueryDto } from './compromissos-query.dto.js';
import { CriarCompromissoDto } from './compromisso.schema.js';
import { Compromisso } from './compromisso.entity.js';

@Injectable()
export class CompromissosService {
  constructor(
    @InjectRepository(Compromisso)
    private readonly repository: Repository<Compromisso>,
  ) {}

  listar(usuarioId: string, filters: CompromissosQueryDto) {
    const query = this.repository
      .createQueryBuilder('compromisso')
      .innerJoin('compromisso.usuario', 'usuario')
      .where('usuario.id = :usuarioId', { usuarioId })
      .orderBy('compromisso.inicio', 'ASC');
    if (filters.status) {
      query.andWhere('compromisso.status = :status', {
        status: filters.status,
      });
    }
    if (filters.from) {
      query.andWhere('compromisso.inicio >= :from', {
        from: `${filters.from}T00:00:00.000Z`,
      });
    }
    if (filters.to) {
      query.andWhere('compromisso.inicio < :to', {
        to: inclusiveDateEnd(filters.to),
      });
    }
    if (filters.q) {
      query.andWhere(
        '(compromisso.titulo ILIKE :q OR compromisso.descricao ILIKE :q)',
        { q: `%${filters.q}%` },
      );
    }
    return executeListQuery(query, filters);
  }

  async buscar(usuarioId: string, id: string) {
    const compromisso = await this.repository.findOne({
      where: { id, usuario: { id: usuarioId } },
    });
    if (!compromisso)
      throw new NotFoundException('Compromisso não encontrado.');
    return compromisso;
  }

  async criar(usuarioId: string, dto: CriarCompromissoDto) {
    this.validarPeriodo(dto);
    const compromisso = this.repository.create({
      ...dto,
      descricao: dto.descricao ?? null,
      inicio: new Date(dto.inicio),
      fim: new Date(dto.fim),
      status: dto.status ?? 'agendado',
      localizacao: dto.localizacao ?? null,
      lembreteMinutos: dto.lembreteMinutos ?? null,
      usuario: { id: usuarioId },
    });
    return this.repository.save(compromisso);
  }

  async atualizar(usuarioId: string, id: string, dto: CriarCompromissoDto) {
    const compromisso = await this.buscar(usuarioId, id);
    this.validarPeriodo(dto);
    compromisso.titulo = dto.titulo;
    compromisso.descricao = dto.descricao ?? null;
    compromisso.inicio = new Date(dto.inicio);
    compromisso.fim = new Date(dto.fim);
    compromisso.status = dto.status ?? compromisso.status;
    compromisso.localizacao = dto.localizacao ?? null;
    compromisso.lembreteMinutos = dto.lembreteMinutos ?? null;
    return this.repository.save(compromisso);
  }

  async remover(usuarioId: string, id: string) {
    const compromisso = await this.buscar(usuarioId, id);
    await this.repository.remove(compromisso);
  }

  private validarPeriodo(dto: CriarCompromissoDto) {
    if (new Date(dto.fim) <= new Date(dto.inicio)) {
      throw new BadRequestException('O fim deve ser posterior ao início.');
    }
  }
}
