import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity.js';
import { RecorrenciaConta } from './recorrencia-conta.entity.js';

export enum TipoConta {
  CONTA = 'conta',
  DIVIDA = 'divida',
}

export enum StatusConta {
  PENDENTE = 'pendente',
  PAGA = 'paga',
  CANCELADA = 'cancelada',
}

@Entity('contas')
@Check('CHK_contas_valor', '"valor" > 0')
@Check('CHK_contas_valor_pago', '"valorPago" >= 0 AND "valorPago" <= "valor"')
@Check('CHK_contas_status', `"status" IN ('pendente', 'paga', 'cancelada')`)
@Check('CHK_contas_tipo', `"tipo" IN ('conta', 'divida')`)
@Check('CHK_contas_pago_total', `"status" <> 'paga' OR "valorPago" = "valor"`)
@Index('IDX_contas_usuario_vencimento', ['usuario', 'vencimento'])
@Index('UQ_contas_recorrencia_vencimento', ['recorrencia', 'vencimento'], {
  unique: true,
})
export class Conta {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 120 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  valor!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  valorPago!: string;

  @Column({ type: 'date' })
  vencimento!: string;

  @Column({ type: 'varchar', length: 20, default: StatusConta.PENDENTE })
  status!: StatusConta;

  @Column({ type: 'varchar', length: 20, default: TipoConta.CONTA })
  tipo!: TipoConta;

  @Column({ type: 'varchar', length: 60, nullable: true })
  categoria!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  pagoEm!: Date | null;

  @ManyToOne(() => RecorrenciaConta, { nullable: true, onDelete: 'SET NULL' })
  recorrencia!: RecorrenciaConta | null;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  usuario!: Usuario;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
