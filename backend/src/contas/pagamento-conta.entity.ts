import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Conta } from './conta.entity.js';

@Entity('pagamentos_contas')
@Check('CHK_pagamentos_contas_valor', '"valor" > 0')
@Index('IDX_pagamentos_contas_conta_data', ['conta', 'pagoEm'])
export class PagamentoConta {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  valor!: string;

  @Column({ type: 'timestamptz' })
  pagoEm!: Date;

  @Column({ type: 'varchar', length: 30, nullable: true })
  metodo!: string | null;

  @Column({ type: 'text', nullable: true })
  observacao!: string | null;

  @ManyToOne(() => Conta, { onDelete: 'CASCADE' })
  conta!: Conta;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;
}
