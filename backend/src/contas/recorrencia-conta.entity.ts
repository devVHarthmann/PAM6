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
import { TipoConta } from './conta.entity.js';

@Entity('recorrencias_contas')
@Check('CHK_recorrencias_contas_dia', '"diaVencimento" BETWEEN 1 AND 31')
@Check('CHK_recorrencias_contas_valor', '"valor" > 0')
@Check('CHK_recorrencias_contas_tipo', `"tipo" IN ('conta', 'divida')`)
@Index('IDX_recorrencias_contas_ativas', ['ativa', 'proximoVencimento'])
export class RecorrenciaConta {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 120 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  valor!: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  categoria!: string | null;

  @Column({ type: 'varchar', length: 20 })
  tipo!: TipoConta;

  @Column({ type: 'smallint' })
  diaVencimento!: number;

  @Column({ type: 'date' })
  proximoVencimento!: string;

  @Column({ type: 'date', nullable: true })
  terminaEm!: string | null;

  @Column({ type: 'boolean', default: true })
  ativa!: boolean;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  usuario!: Usuario;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
