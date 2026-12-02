import {
  Column,
  Check,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity.js';

export enum TipoLancamento {
  DESPESA = 'despesa',
  RECEITA = 'receita',
}

@Entity('lancamentos')
@Check('CHK_lancamentos_valor', '"valor" > 0')
@Check('CHK_lancamentos_tipo', `"tipo" IN ('despesa', 'receita')`)
@Index('IDX_lancamentos_usuario_data_tipo', ['usuario', 'data', 'tipo'])
export class Lancamento {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 120 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  valor!: string;

  @Column({ type: 'date' })
  data!: string;

  @Column({ length: 20 })
  tipo!: TipoLancamento;

  @Column({ type: 'varchar', length: 60, nullable: true })
  categoria!: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  usuario!: Usuario;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  atualizadoEm!: Date;
}
