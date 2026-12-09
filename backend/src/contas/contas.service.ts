import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cron } from '@nestjs/schedule';
import { DataSource, EntityManager, Repository } from 'typeorm';
import {
  executeListQuery,
  inclusiveDateEnd,
} from '../common/list-query.util.js';
import { Conta, StatusConta, TipoConta } from './conta.entity.js';
import { ContaDto, PagamentoContaDto } from './conta.dto.js';
import { PagamentoConta } from './pagamento-conta.entity.js';
import { RecorrenciaConta } from './recorrencia-conta.entity.js';
import { ContasQueryDto } from './contas-query.dto.js';

@Injectable()
export class ContasService implements OnModuleInit {
  constructor(
    @InjectRepository(Conta)
    private readonly contas: Repository<Conta>,
    @InjectRepository(PagamentoConta)
    private readonly pagamentos: Repository<PagamentoConta>,
    @InjectRepository(RecorrenciaConta)
    private readonly recorrencias: Repository<RecorrenciaConta>,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.gerarVencimentosDoMes();
  }

  @Cron('0 0 1 * * *')
  async gerarVencimentosDoMes(): Promise<void> {
    const hoje = new Date();
    const fimDoMes = new Date(
      Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 0),
    )
      .toISOString()
      .slice(0, 10);
    const recorrenciasAtivas = await this.recorrencias.find({
      where: { ativa: true },
      relations: { usuario: true },
    });

    for (const recorrencia of recorrenciasAtivas) {
      await this.dataSource.transaction(async (manager) => {
        const repositorio = manager.getRepository(RecorrenciaConta);
        const atual = await repositorio.findOne({
          where: { id: recorrencia.id, ativa: true },
          lock: { mode: 'pessimistic_write' },
        });
        if (!atual) return;
        atual.usuario = recorrencia.usuario;

        while (
          atual.proximoVencimento <= fimDoMes &&
          (!atual.terminaEm || atual.proximoVencimento <= atual.terminaEm)
        ) {
          await this.inserirOcorrencia(manager, atual);
          atual.proximoVencimento = calcularProximoVencimento(
            atual.proximoVencimento,
            atual.diaVencimento,
          );
        }

        if (atual.terminaEm && atual.proximoVencimento > atual.terminaEm) {
          atual.ativa = false;
        }
        await repositorio.save(atual);
      });
    }
  }

  async listar(
    usuarioId: string,
    filters: ContasQueryDto,
    tipoFixo?: TipoConta,
  ) {
    const query = this.contas
      .createQueryBuilder('conta')
      .leftJoinAndSelect('conta.recorrencia', 'recorrencia')
      .innerJoin('conta.usuario', 'usuario')
      .where('usuario.id = :usuarioId', { usuarioId })
      .orderBy('conta.vencimento', 'ASC')
      .addOrderBy('conta.criadoEm', 'ASC');
    const tipo = tipoFixo ?? filters.tipo;
    if (tipo) query.andWhere('conta.tipo = :tipo', { tipo });
    if (filters.status === 'atrasada') {
      query
        .andWhere('conta.status = :pendente', {
          pendente: StatusConta.PENDENTE,
        })
        .andWhere('conta.vencimento < :hoje', {
          hoje: new Date().toISOString().slice(0, 10),
        });
    } else if (filters.status) {
      query.andWhere('conta.status = :status', { status: filters.status });
    }
    if (filters.categoria) {
      query.andWhere('conta.categoria = :categoria', {
        categoria: filters.categoria,
      });
    }
    if (filters.from) {
      query.andWhere('conta.vencimento >= :from', { from: filters.from });
    }
    if (filters.to) {
      query.andWhere('conta.vencimento < :to', {
        to: inclusiveDateEnd(filters.to).slice(0, 10),
      });
    }
    if (filters.q) {
      query.andWhere('(conta.titulo ILIKE :q OR conta.descricao ILIKE :q)', {
        q: `%${filters.q}%`,
      });
    }
    const result = await executeListQuery(query, filters);
    return {
      ...result,
      data: result.data.map((conta) => this.apresentar(conta)),
    };
  }

  async buscar(usuarioId: string, id: string, tipo?: TipoConta) {
    const conta = await this.contas.findOne({
      where: {
        id,
        usuario: { id: usuarioId },
        ...(tipo ? { tipo } : {}),
      },
      relations: { recorrencia: true },
    });
    if (!conta) throw new NotFoundException('Conta não encontrada.');
    return this.apresentar(conta);
  }

  async criar(usuarioId: string, dto: ContaDto, tipoPadrao?: TipoConta) {
    if (dto.recorrenciaTerminaEm && dto.recorrenciaTerminaEm < dto.vencimento) {
      throw new BadRequestException(
        'O fim da recorrência deve ser igual ou posterior ao primeiro vencimento.',
      );
    }

    const tipo = tipoPadrao ?? dto.tipo ?? TipoConta.CONTA;
    return this.dataSource.transaction(async (manager) => {
      let recorrencia: RecorrenciaConta | null = null;
      if (dto.recorrenteMensal) {
        recorrencia = await manager.getRepository(RecorrenciaConta).save(
          manager.getRepository(RecorrenciaConta).create({
            titulo: dto.titulo,
            descricao: dto.descricao ?? null,
            valor: dto.valor.toFixed(2),
            categoria: dto.categoria ?? null,
            tipo,
            diaVencimento: Number(dto.vencimento.slice(8, 10)),
            proximoVencimento: calcularProximoVencimento(
              dto.vencimento,
              Number(dto.vencimento.slice(8, 10)),
            ),
            terminaEm: dto.recorrenciaTerminaEm ?? null,
            ativa: true,
            usuario: { id: usuarioId },
          }),
        );
      }

      const conta = manager.getRepository(Conta).create({
        titulo: dto.titulo,
        descricao: dto.descricao ?? null,
        valor: dto.valor.toFixed(2),
        valorPago: '0.00',
        vencimento: dto.vencimento,
        status: StatusConta.PENDENTE,
        tipo,
        categoria: dto.categoria ?? null,
        pagoEm: null,
        recorrencia,
        usuario: { id: usuarioId },
      });
      return this.apresentar(await manager.getRepository(Conta).save(conta));
    });
  }

  async atualizar(
    usuarioId: string,
    id: string,
    dto: ContaDto,
    tipo?: TipoConta,
  ) {
    const conta = await this.buscar(usuarioId, id, tipo);
    if (conta.status === StatusConta.CANCELADA) {
      throw new BadRequestException(
        'Reative a conta antes de alterar seus dados.',
      );
    }
    if (paraCentavos(conta.valorPago) > paraCentavos(dto.valor)) {
      throw new BadRequestException(
        'O valor da conta não pode ser menor que o total já pago.',
      );
    }
    if (conta.recorrencia) {
      throw new BadRequestException(
        'Edite contas recorrentes pela recorrência, não por uma ocorrência.',
      );
    }
    if (
      dto.recorrenteMensal !== undefined ||
      dto.recorrenciaTerminaEm !== undefined
    ) {
      throw new BadRequestException(
        'A recorrência mensal só pode ser configurada ao criar uma conta.',
      );
    }
    conta.titulo = dto.titulo;
    conta.descricao = dto.descricao ?? null;
    conta.valor = dto.valor.toFixed(2);
    conta.vencimento = dto.vencimento;
    conta.categoria = dto.categoria ?? null;
    conta.tipo = tipo ?? dto.tipo ?? conta.tipo;
    if (paraCentavos(conta.valorPago) === paraCentavos(conta.valor)) {
      conta.status = StatusConta.PAGA;
    } else {
      conta.status = StatusConta.PENDENTE;
      conta.pagoEm = null;
    }
    return this.apresentar(await this.contas.save(conta));
  }

  async remover(usuarioId: string, id: string, tipo?: TipoConta) {
    await this.contas.remove(await this.buscar(usuarioId, id, tipo));
  }

  async cancelar(usuarioId: string, id: string, tipo?: TipoConta) {
    const conta = await this.buscar(usuarioId, id, tipo);
    if (conta.status === StatusConta.PAGA) {
      throw new BadRequestException('Uma conta paga não pode ser cancelada.');
    }
    conta.status = StatusConta.CANCELADA;
    return this.apresentar(await this.contas.save(conta));
  }

  async reativar(usuarioId: string, id: string, tipo?: TipoConta) {
    const conta = await this.buscar(usuarioId, id, tipo);
    if (conta.status !== StatusConta.CANCELADA) {
      throw new BadRequestException(
        'Somente contas canceladas podem ser reativadas.',
      );
    }
    conta.status =
      paraCentavos(conta.valorPago) === paraCentavos(conta.valor)
        ? StatusConta.PAGA
        : StatusConta.PENDENTE;
    return this.apresentar(await this.contas.save(conta));
  }

  async desativarRecorrencia(usuarioId: string, id: string) {
    const recorrencia = await this.recorrencias.findOne({
      where: { id, usuario: { id: usuarioId } },
    });
    if (!recorrencia) {
      throw new NotFoundException('Recorrência não encontrada.');
    }
    recorrencia.ativa = false;
    return this.recorrencias.save(recorrencia);
  }

  async registrarPagamento(
    usuarioId: string,
    contaId: string,
    dto: PagamentoContaDto,
    tipo?: TipoConta,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const repositorio = manager.getRepository(Conta);
      const conta = await repositorio.findOne({
        where: {
          id: contaId,
          usuario: { id: usuarioId },
          ...(tipo ? { tipo } : {}),
        },
        lock: { mode: 'pessimistic_write' },
      });
      if (!conta) throw new NotFoundException('Conta não encontrada.');
      if (conta.status === StatusConta.CANCELADA) {
        throw new BadRequestException(
          'Não é possível registrar pagamento em uma conta cancelada.',
        );
      }

      const totalPagoCentavos =
        paraCentavos(conta.valorPago) + paraCentavos(dto.valor);
      const totalCentavos = paraCentavos(conta.valor);
      if (totalPagoCentavos > totalCentavos) {
        throw new BadRequestException(
          'O pagamento excede o saldo pendente da conta.',
        );
      }

      const pagamentoRepo = manager.getRepository(PagamentoConta);
      const pagamento = pagamentoRepo.create({
        valor: dto.valor.toFixed(2),
        pagoEm: dto.pagoEm ? new Date(dto.pagoEm) : new Date(),
        metodo: dto.metodo ?? null,
        observacao: dto.observacao ?? null,
        conta,
      });
      await pagamentoRepo.save(pagamento);

      conta.valorPago = (totalPagoCentavos / 100).toFixed(2);
      if (totalPagoCentavos === totalCentavos) {
        conta.status = StatusConta.PAGA;
        conta.pagoEm = pagamento.pagoEm;
      }
      await repositorio.save(conta);
      return { pagamento, conta: this.apresentar(conta) };
    });
  }

  listarPagamentos(usuarioId: string, contaId: string, tipo?: TipoConta) {
    return this.buscar(usuarioId, contaId, tipo).then((conta) =>
      this.pagamentos.find({
        where: { conta: { id: conta.id } },
        order: { pagoEm: 'DESC' },
      }),
    );
  }

  private async inserirOcorrencia(
    manager: EntityManager,
    recorrencia: RecorrenciaConta,
  ) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(Conta)
      .values({
        titulo: recorrencia.titulo,
        descricao: recorrencia.descricao,
        valor: recorrencia.valor,
        valorPago: '0.00',
        vencimento: recorrencia.proximoVencimento,
        status: StatusConta.PENDENTE,
        tipo: recorrencia.tipo,
        categoria: recorrencia.categoria,
        pagoEm: null,
        recorrencia: { id: recorrencia.id },
        usuario: { id: recorrencia.usuario.id },
      })
      .orIgnore()
      .execute();
  }

  private apresentar(conta: Conta) {
    const hoje = new Date().toISOString().slice(0, 10);
    const statusExibicao =
      conta.status === StatusConta.PENDENTE && conta.vencimento < hoje
        ? 'atrasada'
        : conta.status;
    return { ...conta, statusExibicao };
  }
}

export function paraCentavos(valor: number | string): number {
  return Math.round(Number(valor) * 100);
}

export function calcularProximoVencimento(data: string, dia: number): string {
  const [ano, mes] = data.split('-').map(Number);
  const proximoMes = new Date(Date.UTC(ano, mes, 1));
  const ultimoDia = new Date(
    Date.UTC(proximoMes.getUTCFullYear(), proximoMes.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const diaFinal = Math.min(dia, ultimoDia);
  return `${proximoMes.getUTCFullYear()}-${String(
    proximoMes.getUTCMonth() + 1,
  ).padStart(2, '0')}-${String(diaFinal).padStart(2, '0')}`;
}
